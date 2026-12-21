import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

describe('Payment Security & Cryptographic Verifications', () => {
    const testSecret = 'secret_test_key_12345';
    const orderId = 'order_DA24df9sdf8';
    const paymentId = 'pay_987df6s7df6';

    function verifyRazorpaySignature(orderId, paymentId, signature, secret) {
        if (
            typeof orderId !== 'string' || !orderId.trim() ||
            typeof paymentId !== 'string' || !paymentId.trim() ||
            typeof signature !== 'string' || !signature.trim()
        ) {
            return false;
        }

        const generatedSignature = crypto
            .createHmac('sha256', secret)
            .update(`${orderId}|${paymentId}`)
            .digest('hex');

        const receivedBuffer = Buffer.from(signature, 'utf8');
        const expectedBuffer = Buffer.from(generatedSignature, 'utf8');

        if (receivedBuffer.length !== expectedBuffer.length) {
            return false;
        }

        return crypto.timingSafeEqual(receivedBuffer, expectedBuffer);
    }

    test('Valid Razorpay signature passes timing-safe verification', () => {
        const validSignature = crypto
            .createHmac('sha256', testSecret)
            .update(`${orderId}|${paymentId}`)
            .digest('hex');

        const result = verifyRazorpaySignature(orderId, paymentId, validSignature, testSecret);
        assert.equal(result, true);
    });

    test('Tampered Razorpay signature is safely rejected', () => {
        const validSignature = crypto
            .createHmac('sha256', testSecret)
            .update(`${orderId}|${paymentId}`)
            .digest('hex');

        const tampered = validSignature.slice(0, -2) + 'aa';
        const result = verifyRazorpaySignature(orderId, paymentId, tampered, testSecret);
        assert.equal(result, false);
    });

    test('Mismatched order ID or payment ID produces signature mismatch', () => {
        const validSignature = crypto
            .createHmac('sha256', testSecret)
            .update(`${orderId}|${paymentId}`)
            .digest('hex');

        const resultWrongOrder = verifyRazorpaySignature('order_attacker_99', paymentId, validSignature, testSecret);
        assert.equal(resultWrongOrder, false);

        const resultWrongPayment = verifyRazorpaySignature(orderId, 'pay_attacker_99', validSignature, testSecret);
        assert.equal(resultWrongPayment, false);
    });

    test('Multi-byte character signature does not throw RangeError and is safely rejected', () => {
        // A 64-character string containing multi-byte characters
        const multiByteString = '🔥'.repeat(32); // 32 emojis = 64 UTF-16 code units, but 128 bytes
        assert.doesNotThrow(() => {
            const result = verifyRazorpaySignature(orderId, paymentId, multiByteString, testSecret);
            assert.equal(result, false);
        });
    });

    test('Non-string or empty signature inputs are rejected immediately', () => {
        assert.equal(verifyRazorpaySignature(orderId, paymentId, null, testSecret), false);
        assert.equal(verifyRazorpaySignature(orderId, paymentId, '', testSecret), false);
        assert.equal(verifyRazorpaySignature(orderId, paymentId, 12345, testSecret), false);
        assert.equal(verifyRazorpaySignature('', paymentId, 'abc', testSecret), false);
        assert.equal(verifyRazorpaySignature(orderId, '', 'abc', testSecret), false);
    });
});

describe('Webhook Signature and Payload Validation', () => {
    const webhookSecret = 'whsec_98f6s7dfg9s8df6sd';
    const payload = JSON.stringify({
        event: 'refund.processed',
        payload: { refund: { entity: { id: 'rfnd_123', payment_id: 'pay_123' } } },
    });

    function verifyWebhookSignature(rawBody, signature, secret) {
        if (!signature || typeof signature !== 'string') return false;
        const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
        const receivedBuf = Buffer.from(signature, 'utf8');
        const expectedBuf = Buffer.from(expected, 'utf8');
        if (receivedBuf.length !== expectedBuf.length) return false;
        return crypto.timingSafeEqual(receivedBuf, expectedBuf);
    }

    function isValidEventId(eventId) {
        return typeof eventId === 'string' && /^[a-zA-Z0-9_\-.]{1,128}$/.test(eventId);
    }

    test('Valid webhook signature matches raw body', () => {
        const sig = crypto.createHmac('sha256', webhookSecret).update(payload).digest('hex');
        assert.equal(verifyWebhookSignature(payload, sig, webhookSecret), true);
    });

    test('Tampered webhook payload rejects signature', () => {
        const sig = crypto.createHmac('sha256', webhookSecret).update(payload).digest('hex');
        const modifiedPayload = JSON.stringify({ event: 'refund.failed' });
        assert.equal(verifyWebhookSignature(modifiedPayload, sig, webhookSecret), false);
    });

    test('Webhook event ID sanitization prevents path traversal and invalid characters', () => {
        assert.equal(isValidEventId('evt_1234567890'), true);
        assert.equal(isValidEventId('webhook-event.123_abc'), true);
        assert.equal(isValidEventId('../evil_path'), false);
        assert.equal(isValidEventId('events/traversal'), false);
        assert.equal(isValidEventId(''), false);
        assert.equal(isValidEventId(null), false);
        assert.equal(isValidEventId('a'.repeat(129)), false); // exceeds 128 chars
    });
});

describe('Order Amount and Currency Enforcement', () => {
    function validatePaymentAgainstOrder(payment, expectedTotalRupees) {
        if (payment.currency !== 'INR') {
            return { valid: false, error: 'Payment currency must be INR.' };
        }
        const expectedPaise = Math.round(expectedTotalRupees * 100);
        if (Number(payment.amount) !== expectedPaise) {
            return { valid: false, error: 'Payment amount does not match the order total.' };
        }
        return { valid: true };
    }

    test('Correct INR currency and exact paise amount passes', () => {
        const payment = { amount: 349900, currency: 'INR', status: 'captured' };
        const result = validatePaymentAgainstOrder(payment, 3499);
        assert.equal(result.valid, true);
    });

    test('Currency other than INR is rejected', () => {
        const payment = { amount: 349900, currency: 'USD', status: 'captured' };
        const result = validatePaymentAgainstOrder(payment, 3499);
        assert.equal(result.valid, false);
        assert.equal(result.error, 'Payment currency must be INR.');
    });

    test('Price tampering (paying ₹1 instead of ₹3,499) is rejected', () => {
        const payment = { amount: 100, currency: 'INR', status: 'captured' };
        const result = validatePaymentAgainstOrder(payment, 3499);
        assert.equal(result.valid, false);
        assert.equal(result.error, 'Payment amount does not match the order total.');
    });

    test('Floating point calculations round cleanly to integer paise', () => {
        const payment = { amount: 349950, currency: 'INR', status: 'captured' };
        const result = validatePaymentAgainstOrder(payment, 3499.50);
        assert.equal(result.valid, true);
    });
});

describe('Request Bounds and Order Validation', () => {
    function validateOrderItemsLength(items) {
        if (!Array.isArray(items) || items.length === 0) {
            return { valid: false, error: 'Order must contain at least one item.' };
        }
        if (items.length > 50) {
            return { valid: false, error: 'Order cannot contain more than 50 items.' };
        }
        return { valid: true };
    }

    test('Empty items array is rejected', () => {
        const result = validateOrderItemsLength([]);
        assert.equal(result.valid, false);
        assert.equal(result.error, 'Order must contain at least one item.');
    });

    test('Normal item list (1 to 50 items) is accepted', () => {
        assert.equal(validateOrderItemsLength([{ productId: 'p1', quantity: 1 }]).valid, true);
        const fiftyItems = Array.from({ length: 50 }, (_, i) => ({ productId: `p${i}`, quantity: 1 }));
        assert.equal(validateOrderItemsLength(fiftyItems).valid, true);
    });

    test('Excessive items array (> 50 items) is rejected to prevent resource exhaustion DoS', () => {
        const fiftyOneItems = Array.from({ length: 51 }, (_, i) => ({ productId: `p${i}`, quantity: 1 }));
        const result = validateOrderItemsLength(fiftyOneItems);
        assert.equal(result.valid, false);
        assert.equal(result.error, 'Order cannot contain more than 50 items.');
    });
});

describe('Order Status Lifecycle & Transitions', () => {
    const allowedNextStatus = {
        Processing: 'Shipped',
        Shipped: 'Out for Delivery',
        'Out for Delivery': 'Delivered',
    };

    function validateStatusTransition(currentStatus, requestedStatus, cancellationRequested) {
        if (currentStatus === requestedStatus) {
            return { valid: true, alreadySet: true };
        }
        if (currentStatus === 'Cancelled') {
            return { valid: false, error: 'Cancelled orders cannot be changed.' };
        }
        if (allowedNextStatus[currentStatus] !== requestedStatus) {
            return { valid: false, error: 'Invalid order status transition.' };
        }
        if (cancellationRequested === true && currentStatus === 'Processing') {
            return { valid: false, error: 'This order has a pending cancellation request.' };
        }
        return { valid: true, alreadySet: false };
    }

    test('Follows linear status path: Processing -> Shipped -> Out for Delivery -> Delivered', () => {
        assert.equal(validateStatusTransition('Processing', 'Shipped', false).valid, true);
        assert.equal(validateStatusTransition('Shipped', 'Out for Delivery', false).valid, true);
        assert.equal(validateStatusTransition('Out for Delivery', 'Delivered', false).valid, true);
    });

    test('Rejects skipping steps (e.g. Processing -> Delivered directly)', () => {
        const result = validateStatusTransition('Processing', 'Delivered', false);
        assert.equal(result.valid, false);
        assert.equal(result.error, 'Invalid order status transition.');
    });

    test('Rejects transition when cancellation is requested', () => {
        const result = validateStatusTransition('Processing', 'Shipped', true);
        assert.equal(result.valid, false);
        assert.equal(result.error, 'This order has a pending cancellation request.');
    });

    test('Rejects modifying already cancelled orders', () => {
        const result = validateStatusTransition('Cancelled', 'Processing', false);
        assert.equal(result.valid, false);
        assert.equal(result.error, 'Cancelled orders cannot be changed.');
    });

    test('Idempotent status update when status is already set', () => {
        const result = validateStatusTransition('Shipped', 'Shipped', false);
        assert.equal(result.valid, true);
        assert.equal(result.alreadySet, true);
    });
});

describe('Admin Authorization Logic', () => {
    const DEFAULT_ADMIN_UID = 'Gv0dgh6nH9gsyiDdZDTuXilUzPm2';

    function isAuthorizedAdmin(uid, configuredAdminUid = undefined) {
        const targetAdminUid = configuredAdminUid || DEFAULT_ADMIN_UID;
        return uid === targetAdminUid;
    }

    test('Default admin UID is authorized', () => {
        assert.equal(isAuthorizedAdmin('Gv0dgh6nH9gsyiDdZDTuXilUzPm2'), true);
    });

    test('Non-admin customer UID is forbidden', () => {
        assert.equal(isAuthorizedAdmin('attacker_uid_99999'), false);
    });

    test('Custom environment configured ADMIN_UID is respected', () => {
        assert.equal(isAuthorizedAdmin('custom_admin_uid_777', 'custom_admin_uid_777'), true);
        assert.equal(isAuthorizedAdmin('Gv0dgh6nH9gsyiDdZDTuXilUzPm2', 'custom_admin_uid_777'), false);
    });
});
