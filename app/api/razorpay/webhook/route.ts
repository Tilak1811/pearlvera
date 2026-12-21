import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { adminDb } from '@/lib/firebaseAdmin';
import { fulfillOrder } from '@/lib/orderFulfillment';

const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

const razorpay =
    razorpayKeyId && razorpayKeySecret
        ? new Razorpay({
              key_id: razorpayKeyId,
              key_secret: razorpayKeySecret,
          })
        : null;

export async function POST(request: NextRequest) {
    try {
        if (!webhookSecret) {
            console.error('RAZORPAY_WEBHOOK_SECRET is missing.');

            return NextResponse.json(
                {
                    error: 'Webhook configuration error.',
                },
                {
                    status: 500,
                }
            );
        }

        const rawBody = await request.text();

        const signature = request.headers.get('x-razorpay-signature');
        const eventId = request.headers.get('x-razorpay-event-id');

        if (
            !eventId ||
            typeof eventId !== 'string' ||
            !/^[a-zA-Z0-9_\-.]{1,128}$/.test(eventId)
        ) {
            return NextResponse.json(
                {
                    error: 'Missing or invalid webhook event ID.',
                },
                {
                    status: 400,
                }
            );
        }

        if (!signature) {
            return NextResponse.json(
                {
                    error: 'Missing webhook signature.',
                },
                {
                    status: 400,
                }
            );
        }

        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(rawBody)
            .digest('hex');

        const receivedSignatureBuffer = Buffer.from(signature, 'utf8');
        const expectedSignatureBuffer = Buffer.from(
            expectedSignature,
            'utf8'
        );

        if (
            receivedSignatureBuffer.length !==
                expectedSignatureBuffer.length ||
            !crypto.timingSafeEqual(
                receivedSignatureBuffer,
                expectedSignatureBuffer
            )
        ) {
            console.error('Invalid Razorpay webhook signature.');

            return NextResponse.json(
                {
                    error: 'Invalid webhook signature.',
                },
                {
                    status: 400,
                }
            );
        }

        let event;

        try {
            event = JSON.parse(rawBody);
        } catch (error) {
            console.error('Invalid Razorpay webhook JSON:', error);

            return NextResponse.json(
                {
                    error: 'Invalid webhook payload.',
                },
                {
                    status: 400,
                }
            );
        }

        console.log(
            'Razorpay webhook received:',
            event.event,
            eventId
        );

        const webhookEventRef = adminDb
            .collection('webhookEvents')
            .doc(eventId);

        /*
         * Atomically claim this webhook event.
         * Only an event marked "processed" is considered permanently handled.
         */
        try {
            await adminDb.runTransaction(async (transaction) => {
                const snapshot = await transaction.get(webhookEventRef);

                if (
                    snapshot.exists &&
                    snapshot.data()?.status === 'processed'
                ) {
                    return;
                }

                transaction.set(
                    webhookEventRef,
                    {
                        eventId,
                        event: event.event || 'unknown',
                        status: 'processing',
                        receivedAt: snapshot.exists
                            ? snapshot.data()?.receivedAt || new Date()
                            : new Date(),
                        updatedAt: new Date(),
                    },
                    {
                        merge: true,
                    }
                );
            });
        } catch (error) {
            console.error(
                'Failed to claim Razorpay webhook event:',
                error
            );

            return NextResponse.json(
                {
                    error: 'Unable to process webhook event.',
                },
                {
                    status: 500,
                }
            );
        }

        /*
         * Check whether this event was already successfully processed.
         */
        const webhookEventSnapshot = await webhookEventRef.get();

        if (
            webhookEventSnapshot.exists &&
            webhookEventSnapshot.data()?.status === 'processed'
        ) {
            console.log(
                'Duplicate Razorpay webhook ignored:',
                eventId
            );

            return NextResponse.json({
                received: true,
                duplicate: true,
            });
        }

        // ==========================================
        // PAYMENT RECOVERY: payment.captured & order.paid
        // ==========================================

        if (
            event.event === 'payment.captured' ||
            event.event === 'order.paid'
        ) {
            if (!razorpay) {
                console.error(
                    'Razorpay configuration missing for payment webhook.'
                );

                return NextResponse.json(
                    {
                        error: 'Razorpay server configuration is missing.',
                    },
                    {
                        status: 500,
                    }
                );
            }

            const paymentEntity = event.payload?.payment?.entity;
            const orderEntity = event.payload?.order?.entity;

            const paymentId = paymentEntity?.id;
            const razorpayOrderId =
                paymentEntity?.order_id || orderEntity?.id;

            if (!paymentId || !razorpayOrderId) {
                console.error(
                    'Payment webhook missing payment ID or order ID:',
                    event.event,
                    eventId
                );

                await webhookEventRef.update({
                    status: 'failed',
                    error: 'Missing payment ID or order ID in webhook payload.',
                    updatedAt: new Date(),
                });

                return NextResponse.json(
                    {
                        error: 'Invalid payment webhook payload.',
                    },
                    {
                        status: 400,
                    }
                );
            }

            // Independent server-side verification against Razorpay API
            let fetchedPayment;
            try {
                fetchedPayment =
                    await razorpay.payments.fetch(paymentId);
            } catch (fetchErr) {
                console.error(
                    'Failed to fetch payment from Razorpay API in webhook:',
                    paymentId,
                    fetchErr
                );

                return NextResponse.json(
                    {
                        error: 'Unable to verify payment with Razorpay.',
                    },
                    {
                        status: 500,
                    }
                );
            }

            if (fetchedPayment.order_id !== razorpayOrderId) {
                console.error(
                    'Webhook payment order ID mismatch:',
                    fetchedPayment.order_id,
                    razorpayOrderId
                );

                await webhookEventRef.update({
                    status: 'failed',
                    error: 'Payment does not belong to specified order.',
                    updatedAt: new Date(),
                });

                return NextResponse.json(
                    {
                        error: 'Payment does not belong to this order.',
                    },
                    {
                        status: 400,
                    }
                );
            }

            if (fetchedPayment.status !== 'captured') {
                console.error(
                    'Webhook payment is not captured:',
                    fetchedPayment.status
                );

                await webhookEventRef.update({
                    status: 'failed',
                    error: 'Payment is not captured.',
                    updatedAt: new Date(),
                });

                return NextResponse.json(
                    {
                        error: 'Payment has not been captured.',
                    },
                    {
                        status: 400,
                    }
                );
            }

            if (fetchedPayment.currency !== 'INR') {
                console.error(
                    'Webhook payment currency is not INR:',
                    fetchedPayment.currency
                );

                await webhookEventRef.update({
                    status: 'failed',
                    error: 'Payment currency must be INR.',
                    updatedAt: new Date(),
                });

                return NextResponse.json(
                    {
                        error: 'Payment currency must be INR.',
                    },
                    {
                        status: 400,
                    }
                );
            }

            // Execute shared fulfillment helper (never trusts prices/quantities from webhook)
            const fulfillment = await fulfillOrder(
                adminDb,
                razorpay,
                {
                    razorpayPaymentId: paymentId,
                    razorpayOrderId,
                    userId: null,
                    paymentAmountPaise: Number(fetchedPayment.amount),
                    paymentCurrency: fetchedPayment.currency,
                    source: 'webhook',
                }
            );

            if (!fulfillment.success) {
                if (fulfillment.code === 'INSUFFICIENT_STOCK') {
                    // Safe refund already recorded/initiated outside transaction
                    await webhookEventRef.update({
                        status: 'processed',
                        reconciliationCaseId:
                            fulfillment.reconciliationCaseId,
                        error: 'INSUFFICIENT_STOCK',
                        processedAt: new Date(),
                        updatedAt: new Date(),
                    });

                    return NextResponse.json({
                        received: true,
                        status: 'reconciliation_created',
                        reconciliationCaseId:
                            fulfillment.reconciliationCaseId,
                    });
                }

                if (fulfillment.code === 'TRANSACTION_FAILED') {
                    // Transient transaction failure: return 500 so Razorpay retries
                    await webhookEventRef.update({
                        status: 'failed',
                        error: 'Fulfillment transaction failed.',
                        updatedAt: new Date(),
                    });

                    return NextResponse.json(
                        {
                            error: 'Fulfillment transaction failed. Please retry.',
                        },
                        {
                            status: 500,
                        }
                    );
                }

                // Intent not found, corrupt data, or claim mismatch
                await webhookEventRef.update({
                    status: 'processed',
                    reconciliationCaseId:
                        fulfillment.reconciliationCaseId,
                    error: fulfillment.error,
                    processedAt: new Date(),
                    updatedAt: new Date(),
                });

                return NextResponse.json({
                    received: true,
                    status: 'reconciliation_created',
                    reconciliationCaseId:
                        fulfillment.reconciliationCaseId,
                });
            }

            // Fulfill succeeded or already fulfilled
            await webhookEventRef.update({
                status: 'processed',
                orderId: fulfillment.orderId,
                alreadyFulfilled: fulfillment.alreadyFulfilled,
                processedAt: new Date(),
                updatedAt: new Date(),
            });

            return NextResponse.json({
                received: true,
                orderId: fulfillment.orderId,
                alreadyFulfilled: fulfillment.alreadyFulfilled,
            });
        }

        // ==========================================
        // REFUND EVENTS
        // ==========================================

        if (event.event === 'refund.processed') {
            const refund = event.payload?.refund?.entity;
            const refundId = refund?.id;
            const paymentId = refund?.payment_id;

            if (!refundId || !paymentId) {
                console.error(
                    'Refund processed webhook is missing refund ID or payment ID.'
                );

                await webhookEventRef.update({
                    status: 'failed',
                    error: 'Missing refund ID or payment ID.',
                    updatedAt: new Date(),
                });

                return NextResponse.json(
                    {
                        error: 'Invalid refund webhook payload.',
                    },
                    {
                        status: 400,
                    }
                );
            }

            const ordersSnapshot = await adminDb
                .collection('orders')
                .where('paymentId', '==', paymentId)
                .limit(1)
                .get();

            if (ordersSnapshot.empty) {
                console.error(
                    'No order found for payment:',
                    paymentId
                );

                await webhookEventRef.update({
                    status: 'failed',
                    error: 'Order not found for payment.',
                    updatedAt: new Date(),
                });

                return NextResponse.json(
                    {
                        error: 'Order not found.',
                    },
                    {
                        status: 500,
                    }
                );
            }

            const orderDoc = ordersSnapshot.docs[0];

            await orderDoc.ref.update({
                refundStatus: 'Refunded',
                refundId: refundId,
                refundedAt: new Date(),
            });

            console.log('Refund marked as Refunded:', refundId);
        }

        if (event.event === 'refund.failed') {
            const refund = event.payload?.refund?.entity;
            const refundId = refund?.id;
            const paymentId = refund?.payment_id;

            if (!refundId || !paymentId) {
                console.error(
                    'Refund failed webhook is missing refund ID or payment ID.'
                );

                await webhookEventRef.update({
                    status: 'failed',
                    error: 'Missing refund ID or payment ID.',
                    updatedAt: new Date(),
                });

                return NextResponse.json(
                    {
                        error: 'Invalid refund webhook payload.',
                    },
                    {
                        status: 400,
                    }
                );
            }

            const ordersSnapshot = await adminDb
                .collection('orders')
                .where('paymentId', '==', paymentId)
                .limit(1)
                .get();

            if (ordersSnapshot.empty) {
                console.error(
                    'No order found for failed refund:',
                    paymentId
                );

                await webhookEventRef.update({
                    status: 'failed',
                    error: 'Order not found for payment.',
                    updatedAt: new Date(),
                });

                return NextResponse.json(
                    {
                        error: 'Order not found.',
                    },
                    {
                        status: 500,
                    }
                );
            }

            const orderDoc = ordersSnapshot.docs[0];

            await orderDoc.ref.update({
                refundStatus: 'Refunded Failed',
                refundId: refundId,
            });

            console.log('Refund marked as failed:', refundId);
        }

        /*
         * Mark webhook as processed
         */
        await webhookEventRef.update({
            status: 'processed',
            processedAt: new Date(),
            updatedAt: new Date(),
        });

        return NextResponse.json({
            received: true,
        });
    } catch (error) {
        console.error('Razorpay webhook error:', error);

        return NextResponse.json(
            {
                error: 'Webhook processing failed.',
            },
            {
                status: 500,
            }
        );
    }
}
