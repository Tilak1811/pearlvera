import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { adminDb } from '@/lib/firebaseAdmin';
import { requireAdminRequest } from '@/lib/adminAuth';

const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

if (!razorpayKeyId || !razorpayKeySecret) {
    throw new Error(
        'Razorpay environment variables are missing.'
    );
}

const razorpay = new Razorpay({
    key_id: razorpayKeyId,
    key_secret: razorpayKeySecret,
});

export async function POST(
    request: NextRequest
) {
    try {
        // ==========================================
        // VERIFY FIREBASE LOGIN & ADMIN CLAIM
        // ==========================================

        const authResult = await requireAdminRequest(
            request.headers.get('authorization'),
            {
                forbiddenError:
                    'Only the Pearlvera admin can sync refunds.',
            }
        );

        if (!authResult.ok) {
            return NextResponse.json(
                { error: authResult.error },
                { status: authResult.status }
            );
        }

        // ==========================================
        // READ REQUEST
        // ==========================================

        const body =
            await request.json();

        const {
            orderId,
            paymentId,
            refundId,
        } = body;

        if (
            !orderId ||
            !paymentId ||
            !refundId
        ) {
            return NextResponse.json(
                {
                    error:
                        'Order ID, payment ID and refund ID are required.',
                },
                {
                    status: 400,
                }
            );
        }

        // ==========================================
        // GET ORDER
        // ==========================================

        const orderRef =
            adminDb
                .collection('orders')
                .doc(orderId);

        const orderSnapshot =
            await orderRef.get();

        if (!orderSnapshot.exists) {
            return NextResponse.json(
                {
                    error:
                        'Order not found.',
                },
                {
                    status: 404,
                }
            );
        }

        const order =
            orderSnapshot.data();

        // ==========================================
        // VERIFY REFUND BELONGS TO ORDER
        // ==========================================

        if (
            order?.paymentMethod !==
            'Razorpay'
        ) {
            return NextResponse.json(
                {
                    error:
                        'This order was not paid using Razorpay.',
                },
                {
                    status: 400,
                }
            );
        }

        if (
            order?.paymentId !==
            paymentId
        ) {
            return NextResponse.json(
                {
                    error:
                        'Payment does not belong to this order.',
                },
                {
                    status: 400,
                }
            );
        }

        if (
            order?.refundId !==
            refundId
        ) {
            return NextResponse.json(
                {
                    error:
                        'Refund does not belong to this order.',
                },
                {
                    status: 400,
                }
            );
        }

        // ==========================================
        // FETCH REFUND FROM RAZORPAY
        // ==========================================

        const refund =
            await razorpay.refunds.fetch(
                refundId
            );

        // ==========================================
        // VERIFY PAYMENT MATCH
        // ==========================================

        if (
            refund.payment_id !==
            paymentId
        ) {
            return NextResponse.json(
                {
                    error:
                        'Razorpay refund does not belong to this payment.',
                },
                {
                    status: 400,
                }
            );
        }

        // ==========================================
        // UPDATE PEARLVERA STATUS
        // ==========================================

        if (
            refund.status ===
            'processed'
        ) {
            await orderRef.update({
                refundStatus:
                    'Refunded',

                refundId:
                    refund.id,

                refundedAt:
                    new Date(),
            });
        } else if (
            refund.status ===
            'failed'
        ) {
            await orderRef.update({
                refundStatus:
                    'Refund Failed',

                refundId:
                    refund.id,
            });
        } else {
            await orderRef.update({
                refundStatus:
                    'Refund Pending',

                refundId:
                    refund.id,
            });
        }

        return NextResponse.json({
            success: true,
            refundId:
                refund.id,
            status:
                refund.status,
        });

    } catch (error) {
        console.error(
            'Refund status sync failed:',
            error
        );

        return NextResponse.json(
            {
                error:
                    'Unable to sync refund status.',
            },
            {
                status: 500,
            }
        );
    }
}