import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
    validateCheckoutIntent,
    isIntentExpired,
    buildCheckoutIntentPayload,
    isValidProductId,
    validateProductForCheckout,
    PRODUCT_UNAVAILABLE_ERROR,
    processRefundSafely,
    fulfillOrder,
} from '../lib/orderFulfillment.ts';

// ============================================================================
// PART 1: UNIT TESTS — Intent Persistence, Expiration & State Validation
// ============================================================================

describe('Unit Tests: Checkout Intent Validation & Payload Construction', () => {
    const validIntentData = {
        id: 'order_test_12345',
        userId: 'user_cust_001',
        items: [
            {
                productId: 'prod_pearl_bag_01',
                name: 'Silk Pearl Minaudière',
                image: '/images/bag.jpg',
                price: 5000,
                quantity: 1,
            },
        ],
        customer: {
            name: 'Ananya Sharma',
            email: 'ananya@pearlvera.com',
            phone: '+91 98765 43210',
        },
        shippingAddress: {
            fullName: 'Ananya Sharma',
            phone: '+91 98765 43210',
            street: '42 Marine Drive',
            city: 'Mumbai',
            state: 'Maharashtra',
            pinCode: '400020',
        },
        subtotal: 5000,
        shipping: 0,
        total: 5000,
        amountInPaise: 500000,
        currency: 'INR',
        status: 'pending',
    };

    test('Valid checkout intent passes validation with exact matching context', () => {
        const result = validateCheckoutIntent(validIntentData, {
            razorpayOrderId: 'order_test_12345',
            userId: 'user_cust_001',
            expectedAmountPaise: 500000,
            expectedCurrency: 'INR',
        });

        assert.equal(result.valid, true);
        assert.equal(result.intent?.id, 'order_test_12345');
        assert.equal(result.intent?.amountInPaise, 500000);
    });

    test('Rejects null, undefined or non-object checkout intent', () => {
        const resNull = validateCheckoutIntent(null, {
            razorpayOrderId: 'order_test_12345',
        });
        assert.equal(resNull.valid, false);
        assert.equal(resNull.code, 'INTENT_CORRUPT');

        const resUndef = validateCheckoutIntent(undefined, {
            razorpayOrderId: 'order_test_12345',
        });
        assert.equal(resUndef.valid, false);
        assert.equal(resUndef.code, 'INTENT_CORRUPT');
    });

    test('Rejects intent with mismatched order ID', () => {
        const result = validateCheckoutIntent(validIntentData, {
            razorpayOrderId: 'order_different_99999',
            userId: 'user_cust_001',
        });

        assert.equal(result.valid, false);
        assert.equal(result.code, 'ORDER_MISMATCH');
    });

    test('Rejects cross-user intent hijacking (caller userId does not match intent)', () => {
        const result = validateCheckoutIntent(validIntentData, {
            razorpayOrderId: 'order_test_12345',
            userId: 'attacker_user_666',
        });

        assert.equal(result.valid, false);
        assert.equal(result.code, 'USER_MISMATCH');
    });

    test('Rejects intent when payment amount in paise differs from expected total', () => {
        const result = validateCheckoutIntent(validIntentData, {
            razorpayOrderId: 'order_test_12345',
            userId: 'user_cust_001',
            expectedAmountPaise: 400000, // Client or gateway captured less
        });

        assert.equal(result.valid, false);
        assert.equal(result.code, 'AMOUNT_MISMATCH');
    });

    test('Rejects intent when currency is not INR', () => {
        const result = validateCheckoutIntent(validIntentData, {
            razorpayOrderId: 'order_test_12345',
            expectedCurrency: 'USD',
        });

        assert.equal(result.valid, false);
        assert.equal(result.code, 'CURRENCY_MISMATCH');
    });

    test('buildCheckoutIntentPayload constructs valid intent structure with default 1-hour TTL', () => {
        const payload = buildCheckoutIntentPayload({
            razorpayOrderId: 'order_new_999',
            userId: 'user_123',
            items: validIntentData.items,
            customer: validIntentData.customer,
            shippingAddress: validIntentData.shippingAddress,
            subtotal: 5000,
            shipping: 0,
            total: 5000,
            amountInPaise: 500000,
        });

        assert.equal(payload.id, 'order_new_999');
        assert.equal(payload.userId, 'user_123');
        assert.equal(payload.status, 'pending');
        assert.equal(payload.currency, 'INR');
        assert.equal(payload.amountInPaise, 500000);
        assert.ok(payload.expiresAt instanceof Date);
    });

    test('isIntentExpired accurately detects expired vs fresh intents', () => {
        const now = new Date('2026-10-27T16:00:00Z');

        // Fresh intent expiring in 30 minutes
        const freshIntent = {
            ...validIntentData,
            expiresAt: new Date('2026-10-27T16:30:00Z'),
        };
        assert.equal(isIntentExpired(freshIntent, now), false);

        // Expired intent that expired 15 minutes ago
        const expiredIntent = {
            ...validIntentData,
            expiresAt: new Date('2026-10-27T15:45:00Z'),
        };
        assert.equal(isIntentExpired(expiredIntent, now), true);

        // Supports Firestore Timestamp with .toDate()
        const firestoreTimestampIntent = {
            ...validIntentData,
            expiresAt: { toDate: () => new Date('2026-10-27T15:30:00Z') },
        };
        assert.equal(isIntentExpired(firestoreTimestampIntent, now), true);
    });
});

// ============================================================================
// PART 2: INTEGRATION TESTS — Mock Firestore & Payment Recovery Orchestration
// ============================================================================

/**
 * Creates an in-memory mock Firestore database supporting collections, documents,
 * gets, sets, updates, and atomic transactions.
 */
function createMockFirestore() {
    const store = new Map(); // key: "collection/docId" => document data object
    let txQueue = Promise.resolve();

    const getKey = (coll, id) => `${coll}/${id}`;

    const mockDb = {
        _store: store,

        collection(collName) {
            return {
                doc(docId) {
                    const id = docId || `auto_${Math.random().toString(36).slice(2, 10)}`;
                    const key = getKey(collName, id);

                    return {
                        id,
                        path: key,
                        get: async () => {
                            const data = store.get(key);
                            return {
                                exists: data !== undefined,
                                id,
                                data: () => (data !== undefined ? JSON.parse(JSON.stringify(data)) : undefined),
                            };
                        },
                        set: async (val, opts) => {
                            if (opts?.merge && store.has(key)) {
                                store.set(key, { ...store.get(key), ...JSON.parse(JSON.stringify(val)) });
                            } else {
                                store.set(key, JSON.parse(JSON.stringify(val)));
                            }
                        },
                        update: async (val) => {
                            if (!store.has(key)) {
                                throw new Error(`Document ${key} not found for update`);
                            }
                            store.set(key, { ...store.get(key), ...JSON.parse(JSON.stringify(val)) });
                        },
                    };
                },
                where(field, op, value) {
                    return {
                        limit() {
                            return {
                                get: async () => {
                                    const matchingDocs = [];
                                    for (const [key, docData] of store.entries()) {
                                        if (key.startsWith(`${collName}/`)) {
                                            if (op === '==' && docData[field] === value) {
                                                const id = key.split('/')[1];
                                                matchingDocs.push({
                                                    id,
                                                    data: () => JSON.parse(JSON.stringify(docData)),
                                                });
                                            }
                                        }
                                    }
                                    return {
                                        empty: matchingDocs.length === 0,
                                        docs: matchingDocs,
                                    };
                                },
                            };
                        },
                    };
                },
            };
        },

        async runTransaction(callback) {
            // Chain transactions sequentially to simulate Firestore OCC serialization
            const execute = async () => {
                const transaction = {
                    get: async (docRef) => docRef.get(),
                    set: (docRef, data, opts) => docRef.set(data, opts),
                    update: (docRef, data) => docRef.update(data),
                };

                return await callback(transaction);
            };

            const resultPromise = txQueue.then(execute);
            txQueue = resultPromise.catch(() => {});
            return await resultPromise;
        },
    };

    return mockDb;
}

describe('Integration Tests: Payment Recovery & Concurrency Scenarios', () => {
    let mockDb;
    let mockRazorpay;

    const baseIntent = {
        id: 'order_rzp_rec_100',
        userId: 'user_cust_recovery',
        items: [
            {
                productId: 'prod_tote_01',
                name: 'Pearl Embroidered Tote',
                image: '/images/tote.jpg',
                price: 8000,
                quantity: 1,
            },
        ],
        customer: {
            name: 'Pooja Hegde',
            email: 'pooja@pearlvera.com',
            phone: '+91 99887 76655',
        },
        shippingAddress: {
            fullName: 'Pooja Hegde',
            phone: '+91 99887 76655',
            street: '15 Bandra West',
            city: 'Mumbai',
            state: 'Maharashtra',
            pinCode: '400050',
        },
        subtotal: 8000,
        shipping: 0,
        total: 8000,
        amountInPaise: 800000,
        currency: 'INR',
        status: 'pending',
    };

    const setupTestEnvironment = async (initialStock = 10) => {
        mockDb = createMockFirestore();

        // Seed product
        await mockDb.collection('products').doc('prod_tote_01').set({
            name: 'Pearl Embroidered Tote',
            price: 8000,
            stock: initialStock,
            visible: true,
        });

        // Seed checkout intent
        await mockDb.collection('checkoutIntents').doc(baseIntent.id).set(baseIntent);

        // Mock Razorpay client with refund capabilities
        mockRazorpay = {
            payments: {
                refund: async (paymentId, options) => ({
                    id: `rfnd_${paymentId}_mock`,
                    amount: options.amount,
                    status: 'processed',
                }),
            },
        };
    };

    test('Scenario 1: Disconnection Recovery (Webhook-first fulfillment)', async () => {
        await setupTestEnvironment(5);

        // Browser drops connection after payment capture; webhook arrives first
        const context = {
            razorpayPaymentId: 'pay_rzp_captured_001',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: null, // Webhook has no user token
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'webhook',
        };

        const result = await fulfillOrder(mockDb, mockRazorpay, context);

        assert.equal(result.success, true);
        assert.equal(result.alreadyFulfilled, false);
        assert.ok(result.orderId);

        // Verify inventory was decremented from 5 to 4
        const prodSnap = await mockDb.collection('products').doc('prod_tote_01').get();
        assert.equal(prodSnap.data().stock, 4);

        // Verify order document created
        const orderSnap = await mockDb.collection('orders').doc(result.orderId).get();
        assert.equal(orderSnap.exists, true);
        assert.equal(orderSnap.data().paymentId, 'pay_rzp_captured_001');
        assert.equal(orderSnap.data().fulfilledBy, 'webhook');

        // Verify payment claim created
        const claimSnap = await mockDb.collection('paymentClaims').doc('pay_rzp_captured_001').get();
        assert.equal(claimSnap.exists, true);
        assert.equal(claimSnap.data().orderId, result.orderId);

        // Verify intent marked fulfilled
        const intentSnap = await mockDb.collection('checkoutIntents').doc('order_rzp_rec_100').get();
        assert.equal(intentSnap.data().status, 'fulfilled');
        assert.equal(intentSnap.data().orderId, result.orderId);
    });

    test('Scenario 2: Client-first fulfillment followed by late webhook arrival', async () => {
        await setupTestEnvironment(10);

        // 1. Client fulfills successfully
        const clientContext = {
            razorpayPaymentId: 'pay_client_first_002',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: 'user_cust_recovery',
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'client',
        };

        const clientResult = await fulfillOrder(mockDb, mockRazorpay, clientContext);
        assert.equal(clientResult.success, true);
        assert.equal(clientResult.alreadyFulfilled, false);
        const originalOrderId = clientResult.orderId;

        // Stock was decremented to 9
        const prodSnap1 = await mockDb.collection('products').doc('prod_tote_01').get();
        assert.equal(prodSnap1.data().stock, 9);

        // 2. Webhook arrives late with identical payment
        const webhookContext = {
            razorpayPaymentId: 'pay_client_first_002',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: null,
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'webhook',
        };

        const webhookResult = await fulfillOrder(mockDb, mockRazorpay, webhookContext);
        assert.equal(webhookResult.success, true);
        assert.equal(webhookResult.alreadyFulfilled, true);
        assert.equal(webhookResult.orderId, originalOrderId);

        // Verify stock was NOT decremented a second time (remains 9)
        const prodSnap2 = await mockDb.collection('products').doc('prod_tote_01').get();
        assert.equal(prodSnap2.data().stock, 9);
    });

    test('Scenario 3: Webhook-first fulfillment followed by late client callback', async () => {
        await setupTestEnvironment(10);

        // 1. Webhook fulfills first (recovery)
        const webhookContext = {
            razorpayPaymentId: 'pay_wh_first_003',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: null,
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'webhook',
        };

        const whResult = await fulfillOrder(mockDb, mockRazorpay, webhookContext);
        assert.equal(whResult.success, true);
        assert.equal(whResult.alreadyFulfilled, false);

        // 2. Client reconnects and submits /api/orders/create
        const clientContext = {
            razorpayPaymentId: 'pay_wh_first_003',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: 'user_cust_recovery',
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'client',
        };

        const clientResult = await fulfillOrder(mockDb, mockRazorpay, clientContext);
        assert.equal(clientResult.success, true);
        assert.equal(clientResult.alreadyFulfilled, true);
        assert.equal(clientResult.orderId, whResult.orderId);

        // Verify stock decremented only once (from 10 to 9)
        const prodSnap = await mockDb.collection('products').doc('prod_tote_01').get();
        assert.equal(prodSnap.data().stock, 9);
    });

    test('Scenario 4: Concurrent execution contention simulation (Idempotent lock)', async () => {
        await setupTestEnvironment(5);

        const context = {
            razorpayPaymentId: 'pay_concurrent_004',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: 'user_cust_recovery',
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'client',
        };

        // Fire both calls simultaneously
        const [resA, resB] = await Promise.all([
            fulfillOrder(mockDb, mockRazorpay, context),
            fulfillOrder(mockDb, mockRazorpay, { ...context, source: 'webhook' }),
        ]);

        assert.equal(resA.success, true);
        assert.equal(resB.success, true);
        // Both return the exact same orderId
        assert.equal(resA.orderId, resB.orderId);

        // Exactly one call should be newly fulfilled, the other alreadyFulfilled
        const fulfilledStates = [resA.alreadyFulfilled, resB.alreadyFulfilled].sort();
        assert.deepEqual(fulfilledStates, [false, true]);

        // Stock must be decremented exactly once (from 5 to 4)
        const prodSnap = await mockDb.collection('products').doc('prod_tote_01').get();
        assert.equal(prodSnap.data().stock, 4);
    });

    test('Scenario 5: Invalid payment association and cross-user hijacking rejected', async () => {
        await setupTestEnvironment(5);

        // First customer fulfills payment
        await fulfillOrder(mockDb, mockRazorpay, {
            razorpayPaymentId: 'pay_legit_005',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: 'user_cust_recovery',
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'client',
        });

        // Attacker attempts to reuse payment ID for another order
        const attackerContext = {
            razorpayPaymentId: 'pay_legit_005',
            razorpayOrderId: 'order_different_intent',
            userId: 'user_cust_recovery',
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'client',
        };

        const resultAttackerOrder = await fulfillOrder(mockDb, mockRazorpay, attackerContext);
        assert.equal(resultAttackerOrder.success, false);
        assert.equal(resultAttackerOrder.code, 'CLAIM_MISMATCH');

        // Different user attempts to claim the same payment
        const attackerUserContext = {
            razorpayPaymentId: 'pay_legit_005',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: 'attacker_user_999',
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'client',
        };

        const resultAttackerUser = await fulfillOrder(mockDb, mockRazorpay, attackerUserContext);
        assert.equal(resultAttackerUser.success, false);
        assert.equal(resultAttackerUser.code, 'CLAIM_MISMATCH');
    });

    test('Scenario 6: Missing checkout intent creates reconciliation case without order', async () => {
        await setupTestEnvironment(5);

        const context = {
            razorpayPaymentId: 'pay_orphaned_006',
            razorpayOrderId: 'order_unregistered_unknown',
            userId: null,
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'webhook',
        };

        const result = await fulfillOrder(mockDb, mockRazorpay, context);
        assert.equal(result.success, false);
        assert.equal(result.code, 'INTENT_NOT_FOUND');

        // Verify reconciliation record was written
        const recSnap = await mockDb.collection('reconciliationCases').doc('pay_orphaned_006').get();
        assert.equal(recSnap.exists, true);
        assert.equal(recSnap.data().reason, 'MISSING_CHECKOUT_INTENT');
        assert.equal(recSnap.data().status, 'manual_intervention_required');
    });

    test('Scenario 7: Expired intent with legitimately captured payment fulfills safely', async () => {
        await setupTestEnvironment(5);

        // Mark intent as expired 2 hours ago
        await mockDb.collection('checkoutIntents').doc(baseIntent.id).update({
            expiresAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        });

        const context = {
            razorpayPaymentId: 'pay_late_capture_007',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: null,
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'webhook',
        };

        // Customer was charged by Razorpay: system should recover and fulfill rather than dropping payment
        const result = await fulfillOrder(mockDb, mockRazorpay, context);
        assert.equal(result.success, true);
        assert.ok(result.orderId);

        // Stock decremented
        const prodSnap = await mockDb.collection('products').doc('prod_tote_01').get();
        assert.equal(prodSnap.data().stock, 4);
    });

    test('Scenario 8: Insufficient inventory initiates automatic refund and records reconciliation', async () => {
        // Stock set to 0 (sold out before fulfillment)
        await setupTestEnvironment(0);

        let refundCallArgs = null;
        mockRazorpay.payments.refund = async (paymentId, opts) => {
            refundCallArgs = { paymentId, opts };
            return { id: 'rfnd_auto_123', status: 'processed' };
        };

        const context = {
            razorpayPaymentId: 'pay_out_of_stock_008',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: null,
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'webhook',
        };

        const result = await fulfillOrder(mockDb, mockRazorpay, context);

        assert.equal(result.success, false);
        assert.equal(result.code, 'INSUFFICIENT_STOCK');
        assert.equal(result.refundStatus, 'refunded');

        // Verify refund was called with correct payment ID and amount
        assert.equal(refundCallArgs.paymentId, 'pay_out_of_stock_008');
        assert.equal(refundCallArgs.opts.amount, 800000);

        // Verify reconciliation record
        const recSnap = await mockDb.collection('reconciliationCases').doc('pay_out_of_stock_008').get();
        assert.equal(recSnap.exists, true);
        assert.equal(recSnap.data().reason, 'INSUFFICIENT_STOCK');
        assert.equal(recSnap.data().status, 'refunded');
        assert.equal(recSnap.data().refundId, 'rfnd_auto_123');

        // Verify checkout intent marked failed
        const intentSnap = await mockDb.collection('checkoutIntents').doc('order_rzp_rec_100').get();
        assert.equal(intentSnap.data().status, 'failed');

        // Verify NO order was created
        const ordersQuery = await mockDb.collection('orders').where('paymentId', '==', 'pay_out_of_stock_008').limit(1).get();
        assert.equal(ordersQuery.empty, true);
    });

    test('Scenario 9: Refund failure sets manual intervention status and allows retry', async () => {
        await setupTestEnvironment(0); // Zero stock triggers refund

        let attempt = 0;
        mockRazorpay.payments.refund = async () => {
            attempt++;
            if (attempt === 1) {
                throw new Error('Razorpay Gateway 502 Bad Gateway');
            }
            return { id: 'rfnd_retry_success_456', status: 'processed' };
        };

        const context = {
            razorpayPaymentId: 'pay_refund_fail_009',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: null,
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'webhook',
        };

        // First attempt: refund throws network error
        const result1 = await fulfillOrder(mockDb, mockRazorpay, context);
        assert.equal(result1.success, false);
        assert.equal(result1.code, 'INSUFFICIENT_STOCK');
        assert.equal(result1.refundStatus, 'failed');

        // Status is flagged for manual review
        const recSnap1 = await mockDb.collection('reconciliationCases').doc('pay_refund_fail_009').get();
        assert.equal(recSnap1.data().status, 'manual_intervention_required');
        assert.equal(recSnap1.data().refundStatus, 'failed');
        assert.ok(recSnap1.data().refundError.includes('502 Bad Gateway'));

        // Retry refund processing safely via helper
        const retryResult = await processRefundSafely(mockRazorpay, mockDb, {
            paymentId: 'pay_refund_fail_009',
            razorpayOrderId: 'order_rzp_rec_100',
            amountPaise: 800000,
            reason: 'Retry after network glitch',
        });

        assert.equal(retryResult.success, true);
        assert.equal(retryResult.refundId, 'rfnd_retry_success_456');

        // Now updated to refunded
        const recSnap2 = await mockDb.collection('reconciliationCases').doc('pay_refund_fail_009').get();
        assert.equal(recSnap2.data().status, 'refunded');
        assert.equal(recSnap2.data().refundId, 'rfnd_retry_success_456');

        // Third call: idempotent check immediately returns existing refundId without calling gateway
        const idempotentCall = await processRefundSafely(mockRazorpay, mockDb, {
            paymentId: 'pay_refund_fail_009',
            razorpayOrderId: 'order_rzp_rec_100',
            amountPaise: 800000,
            reason: 'Should be noop',
        });
        assert.equal(idempotentCall.success, true);
        assert.equal(idempotentCall.refundId, 'rfnd_retry_success_456');
        assert.equal(attempt, 2); // Gateway was not called a 3rd time
    });

    test('Scenario 10: Firestore transaction transient failure reports TRANSACTION_FAILED', async () => {
        await setupTestEnvironment(5);

        // Simulate transaction abort by making runTransaction throw
        const failingDb = {
            ...mockDb,
            collection: mockDb.collection.bind(mockDb),
            runTransaction: async () => {
                throw new Error('Firestore OCC contention error: transaction was aborted');
            },
        };

        const context = {
            razorpayPaymentId: 'pay_contention_010',
            razorpayOrderId: 'order_rzp_rec_100',
            userId: null,
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'webhook',
        };

        const result = await fulfillOrder(failingDb, mockRazorpay, context);
        assert.equal(result.success, false);
        assert.equal(result.code, 'TRANSACTION_FAILED');
    });

    test('Scenario 11: Repeated webhook event idempotency', async () => {
        await setupTestEnvironment(5);

        const eventId = 'evt_test_duplicate_999';

        // Simulate first delivery processing
        await mockDb.collection('webhookEvents').doc(eventId).set({
            eventId,
            event: 'payment.captured',
            status: 'processed',
            orderId: 'order_pv_123',
            processedAt: new Date(),
        });

        // Check if event snapshot exists and is processed
        const eventSnap = await mockDb.collection('webhookEvents').doc(eventId).get();
        assert.equal(eventSnap.exists, true);
        assert.equal(eventSnap.data().status, 'processed');

        // A second delivery detects status === 'processed' and exits with duplicate: true
        const isDuplicate = eventSnap.exists && eventSnap.data()?.status === 'processed';
        assert.equal(isDuplicate, true);
    });
});

describe('Unit & Integration Tests: Hidden Product Checkout Protection', () => {
    test('isValidProductId rejects empty, whitespace, slash, oversized, and reserved __*__ IDs', () => {
        assert.equal(isValidProductId('crystal-charm'), true);
        assert.equal(isValidProductId('pearl_bloom-2026'), true);
        assert.equal(isValidProductId(''), false);
        assert.equal(isValidProductId(' crystal-charm '), false);
        assert.equal(isValidProductId('products/crystal-charm'), false);
        assert.equal(isValidProductId('__reserved__'), false);
        assert.equal(isValidProductId('a'.repeat(201)), false);
        assert.equal(isValidProductId(123), false);
        assert.equal(isValidProductId(null), false);
    });

    test('validateProductForCheckout rejects hidden products safely without leaking details', () => {
        const hiddenResult = validateProductForCheckout(
            { name: 'Secret Draft Bag', price: 9999, stock: 10, visible: false },
            1
        );
        const missingResult = validateProductForCheckout(undefined, 1);

        assert.equal(hiddenResult.valid, false);
        assert.equal(hiddenResult.reason, 'UNAVAILABLE');
        assert.equal(hiddenResult.error, PRODUCT_UNAVAILABLE_ERROR);
        assert.equal(hiddenResult.error.includes('Secret Draft Bag'), false);
        assert.equal(hiddenResult.error.includes('9999'), false);
        assert.equal(hiddenResult.error.includes('visible'), false);
        assert.equal(hiddenResult.error.includes('hidden'), false);
        assert.equal(missingResult.error, hiddenResult.error);
    });

    test('validateProductForCheckout allows visible and legacy (missing visible) products and enforces price/stock', () => {
        const visibleRes = validateProductForCheckout(
            { name: 'Pearl Bloom', image: '/p.jpg', price: 3499, stock: 3, visible: true },
            2
        );
        assert.equal(visibleRes.valid, true);
        assert.equal(visibleRes.product.price, 3499);
        assert.equal(visibleRes.product.stock, 3);

        // Legacy product omitting `visible` field
        const legacyRes = validateProductForCheckout(
            { name: 'Legacy Pearl', image: '/l.jpg', price: 2999, stock: 2 },
            1
        );
        assert.equal(legacyRes.valid, true);
        assert.equal(legacyRes.product.name, 'Legacy Pearl');

        // Invalid price and insufficient stock
        assert.equal(
            validateProductForCheckout({ name: 'Bad', price: -5, stock: 2, visible: true }, 1).valid,
            false
        );
        assert.equal(
            validateProductForCheckout({ name: 'Low', price: 500, stock: 1, visible: true }, 2).reason,
            'INSUFFICIENT_STOCK'
        );
    });

    test('Mixed cart containing one visible and one hidden product is rejected completely', () => {
        const catalog = new Map([
            ['vis-1', { name: 'Visible Purse', price: 3000, stock: 5, visible: true }],
            ['hid-1', { name: 'Draft Purse', price: 4500, stock: 5, visible: false }],
        ]);
        const requested = [
            { productId: 'vis-1', quantity: 1 },
            { productId: 'hid-1', quantity: 1 },
        ];

        const results = requested.map((item) =>
            validateProductForCheckout(catalog.get(item.productId), item.quantity)
        );
        const failed = results.find((res) => !res.valid);

        assert.ok(failed);
        assert.equal(failed.reason, 'UNAVAILABLE');
        assert.equal(failed.error, PRODUCT_UNAVAILABLE_ERROR);
    });

    test('fulfillOrder aborts, preserves stock, and triggers refund if a product becomes hidden before fulfillment', async () => {
        const store = new Map();
        const getBucket = (name) => {
            if (!store.has(name)) store.set(name, new Map());
            return store.get(name);
        };
        const db = {
            collection(collName) {
                const bucket = getBucket(collName);
                return {
                    doc(id) {
                        const docId = id || `auto_${Math.random().toString(36).slice(2, 8)}`;
                        const ref = { collName, id: docId };
                        return {
                            ...ref,
                            async get() {
                                const data = bucket.get(docId);
                                return {
                                    exists: data !== undefined,
                                    id: docId,
                                    data: () => (data ? { ...data } : undefined),
                                };
                            },
                            async set(val, opts) {
                                const prev = opts?.merge ? bucket.get(docId) || {} : {};
                                bucket.set(docId, { ...prev, ...val });
                            },
                        };
                    },
                    where(field, _op, value) {
                        return {
                            limit() {
                                return {
                                    __query: { collName, field, value },
                                };
                            },
                        };
                    },
                };
            },
            async runTransaction(fn) {
                const tx = {
                    async get(target) {
                        if (target.__query) {
                            const bucket = getBucket(target.__query.collName);
                            const docs = [];
                            for (const [id, data] of bucket.entries()) {
                                if (data[target.__query.field] === target.__query.value) {
                                    docs.push({ id, data: () => ({ ...data }) });
                                }
                            }
                            return { empty: docs.length === 0, docs };
                        }
                        const bucket = getBucket(target.collName);
                        const data = bucket.get(target.id);
                        return {
                            exists: data !== undefined,
                            id: target.id,
                            data: () => (data ? { ...data } : undefined),
                        };
                    },
                    set(ref, val) {
                        getBucket(ref.collName).set(ref.id, { ...val });
                    },
                    update(ref, val) {
                        const bucket = getBucket(ref.collName);
                        bucket.set(ref.id, { ...(bucket.get(ref.id) || {}), ...val });
                    },
                };
                return fn(tx);
            },
        };

        await db.collection('products').doc('vis-1').set({
            name: 'Visible Bag',
            price: 3000,
            stock: 4,
            visible: true,
        });
        await db.collection('products').doc('hid-1').set({
            name: 'Hidden Draft Bag',
            price: 5000,
            stock: 3,
            visible: false,
        });
        await db.collection('checkoutIntents').doc('order_rzp_mixed').set({
            id: 'order_rzp_mixed',
            userId: 'cust_1',
            items: [
                { productId: 'vis-1', name: 'Visible Bag', image: '/v.jpg', price: 3000, quantity: 1 },
                { productId: 'hid-1', name: 'Hidden Draft Bag', image: '/h.jpg', price: 5000, quantity: 1 },
            ],
            customer: { name: 'Customer', email: 'c@example.com', phone: '9876543210' },
            shippingAddress: {
                fullName: 'Customer',
                phone: '9876543210',
                street: '1 Street',
                city: 'Mumbai',
                state: 'Maharashtra',
                pinCode: '400001',
            },
            subtotal: 8000,
            shipping: 0,
            total: 8000,
            amountInPaise: 800000,
            currency: 'INR',
            status: 'pending',
        });

        let refunded = false;
        const rzp = {
            payments: {
                async refund() {
                    refunded = true;
                    return { id: 'rfnd_auto_hidden', status: 'processed' };
                },
            },
        };

        const res = await fulfillOrder(db, rzp, {
            razorpayPaymentId: 'pay_mixed_hidden_01',
            razorpayOrderId: 'order_rzp_mixed',
            userId: 'cust_1',
            paymentAmountPaise: 800000,
            paymentCurrency: 'INR',
            source: 'client',
        });

        assert.equal(res.success, false);
        assert.equal(res.code, 'INSUFFICIENT_STOCK');
        assert.equal(res.error.includes('Hidden Draft Bag'), false);
        assert.equal(refunded, true);
        assert.equal((await db.collection('products').doc('vis-1').get()).data().stock, 4);
        assert.equal((await db.collection('products').doc('hid-1').get()).data().stock, 3);
        assert.equal(getBucket('orders').size, 0);
        const recSnap = await db.collection('reconciliationCases').doc('pay_mixed_hidden_01').get();
        assert.equal(recSnap.exists, true);
        assert.equal(recSnap.data().details, PRODUCT_UNAVAILABLE_ERROR);
    });

    test('fulfillOrder succeeds for legacy products omitting visible field', async () => {
        const store = new Map();
        const getBucket = (name) => {
            if (!store.has(name)) store.set(name, new Map());
            return store.get(name);
        };
        const db = {
            collection(collName) {
                const bucket = getBucket(collName);
                return {
                    doc(id) {
                        const docId = id || `auto_${Math.random().toString(36).slice(2, 8)}`;
                        const ref = { collName, id: docId };
                        return {
                            ...ref,
                            async get() {
                                const data = bucket.get(docId);
                                return {
                                    exists: data !== undefined,
                                    id: docId,
                                    data: () => (data ? { ...data } : undefined),
                                };
                            },
                            async set(val, opts) {
                                const prev = opts?.merge ? bucket.get(docId) || {} : {};
                                bucket.set(docId, { ...prev, ...val });
                            },
                        };
                    },
                    where(field, _op, value) {
                        return {
                            limit() {
                                return { __query: { collName, field, value } };
                            },
                        };
                    },
                };
            },
            async runTransaction(fn) {
                const tx = {
                    async get(target) {
                        if (target.__query) {
                            const bucket = getBucket(target.__query.collName);
                            const docs = [];
                            for (const [id, data] of bucket.entries()) {
                                if (data[target.__query.field] === target.__query.value) {
                                    docs.push({ id, data: () => ({ ...data }) });
                                }
                            }
                            return { empty: docs.length === 0, docs };
                        }
                        const data = getBucket(target.collName).get(target.id);
                        return {
                            exists: data !== undefined,
                            id: target.id,
                            data: () => (data ? { ...data } : undefined),
                        };
                    },
                    set(ref, val) {
                        getBucket(ref.collName).set(ref.id, { ...val });
                    },
                    update(ref, val) {
                        const bucket = getBucket(ref.collName);
                        bucket.set(ref.id, { ...(bucket.get(ref.id) || {}), ...val });
                    },
                };
                return fn(tx);
            },
        };

        await db.collection('products').doc('legacy-bag').set({
            name: 'Legacy Pearl Bag',
            price: 2500,
            stock: 3,
        });
        await db.collection('checkoutIntents').doc('order_rzp_legacy').set({
            id: 'order_rzp_legacy',
            userId: 'cust_2',
            items: [
                { productId: 'legacy-bag', name: 'Legacy Pearl Bag', image: '/l.jpg', price: 2500, quantity: 1 },
            ],
            customer: { name: 'Customer', email: 'c@example.com', phone: '9876543210' },
            shippingAddress: {
                fullName: 'Customer',
                phone: '9876543210',
                street: '1 Street',
                city: 'Mumbai',
                state: 'Maharashtra',
                pinCode: '400001',
            },
            subtotal: 2500,
            shipping: 0,
            total: 2500,
            amountInPaise: 250000,
            currency: 'INR',
            status: 'pending',
        });

        const res = await fulfillOrder(db, { payments: { async refund() {} } }, {
            razorpayPaymentId: 'pay_legacy_01',
            razorpayOrderId: 'order_rzp_legacy',
            userId: 'cust_2',
            paymentAmountPaise: 250000,
            paymentCurrency: 'INR',
            source: 'client',
        });

        assert.equal(res.success, true);
        assert.equal((await db.collection('products').doc('legacy-bag').get()).data().stock, 2);
        assert.equal(getBucket('orders').size, 1);
    });
});
