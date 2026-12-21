import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { adminAuth, adminDb } from '@/lib/firebaseAdmin';
import { fulfillOrder } from '@/lib/orderFulfillment';

const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

if (!razorpayKeyId || !razorpayKeySecret) {
    throw new Error('Razorpay server configuration is missing.');
}

const razorpay = new Razorpay({
    key_id: razorpayKeyId,
    key_secret: razorpayKeySecret,
});

export async function POST(request: NextRequest) {
    try {
        // ==========================================
        // AUTHENTICATION
        // ==========================================

        const authorization = request.headers.get('authorization');

        if (!authorization || !authorization.startsWith('Bearer ')) {
            return NextResponse.json(
                {
                    error: 'Authentication required.',
                },
                { status: 401 }
            );
        }

        const idToken = authorization.substring(7);
        let decodedToken;

        try {
            decodedToken = await adminAuth.verifyIdToken(idToken);
        } catch (error) {
            console.error('Firebase token verification failed:', error);

            return NextResponse.json(
                {
                    error: 'Invalid authentication token.',
                },
                { status: 401 }
            );
        }

        const userId = decodedToken.uid;

        // ==========================================
        // REQUEST DATA
        // ==========================================

        const body = await request.json();

        const {
            razorpayPaymentId,
            razorpayOrderId,
            razorpaySignature,
        } = body;

        // ==========================================
        // BASIC VALIDATION
        // ==========================================

        if (
            typeof razorpayPaymentId !== 'string' ||
            !razorpayPaymentId.trim() ||
            typeof razorpayOrderId !== 'string' ||
            !razorpayOrderId.trim() ||
            typeof razorpaySignature !== 'string' ||
            !razorpaySignature.trim()
        ) {
            return NextResponse.json(
                {
                    error: 'Payment information is required.',
                },
                { status: 400 }
            );
        }

        // ==========================================
        // VERIFY PAYMENT SIGNATURE
        // ==========================================

        const generatedSignature = crypto
            .createHmac('sha256', razorpayKeySecret!)
            .update(`${razorpayOrderId}|${razorpayPaymentId}`)
            .digest('hex');

        const receivedSignature = Buffer.from(razorpaySignature, 'utf8');
        const expectedSignature = Buffer.from(generatedSignature, 'utf8');

        const signatureValid =
            receivedSignature.length === expectedSignature.length &&
            crypto.timingSafeEqual(receivedSignature, expectedSignature);

        if (!signatureValid) {
            return NextResponse.json(
                {
                    error: 'Payment verification failed.',
                },
                { status: 400 }
            );
        }

        // ==========================================
        // FETCH PAYMENT FROM RAZORPAY API
        // ==========================================

        const payment = await razorpay.payments.fetch(razorpayPaymentId);

        if (payment.order_id !== razorpayOrderId) {
            return NextResponse.json(
                {
                    error: 'Payment does not belong to this order.',
                },
                { status: 400 }
            );
        }

        if (payment.status !== 'captured') {
            return NextResponse.json(
                {
                    error: 'Payment has not been captured.',
                },
                { status: 400 }
            );
        }

        if (payment.currency !== 'INR') {
            return NextResponse.json(
                {
                    error: 'Payment currency must be INR.',
                },
                { status: 400 }
            );
        }

        // ==========================================
        // ATOMIC ORDER FULFILLMENT
        // ==========================================

        const fulfillment = await fulfillOrder(adminDb, razorpay, {
            razorpayPaymentId,
            razorpayOrderId,
            userId,
            paymentAmountPaise: Number(payment.amount),
            paymentCurrency: payment.currency,
            source: 'client',
        });

        if (!fulfillment.success) {
            const statusCode =
                fulfillment.code === 'INSUFFICIENT_STOCK'
                    ? 409
                    : fulfillment.code === 'TRANSACTION_FAILED'
                      ? 500
                      : 400;

            return NextResponse.json(
                {
                    error: fulfillment.error,
                    code: fulfillment.code,
                    reconciliationCaseId: fulfillment.reconciliationCaseId,
                },
                { status: statusCode }
            );
        }

        return NextResponse.json({
            success: true,
            orderId: fulfillment.orderId,
            alreadyFulfilled: fulfillment.alreadyFulfilled,
        });
    } catch (error) {
        console.error('Secure order creation failed:', error);

        return NextResponse.json(
            {
                error: 'Unable to process order. Please try again or contact support.',
            },
            { status: 500 }
        );
    }
}
