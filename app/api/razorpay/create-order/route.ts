import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { adminAuth, adminDb } from '@/lib/firebaseAdmin';
import {
    validateOrderCustomer,
    validateOrderShippingAddress,
} from '@/lib/checkoutValidation';
import {
    buildCheckoutIntentPayload,
    type CheckoutIntentItem,
} from '@/lib/orderFulfillment';

type OrderItemInput = {
    productId: string;
    quantity: number;
};

const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

if (!razorpayKeyId || !razorpayKeySecret) {
    throw new Error('Razorpay environment variables are missing.');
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
        const { items, customer, shippingAddress } = body;

        // Validate customer
        const customerValidation = validateOrderCustomer(customer);
        if (!customerValidation.valid) {
            return NextResponse.json(
                {
                    error:
                        customerValidation.error ||
                        'Invalid customer information.',
                },
                { status: 400 }
            );
        }

        // Validate shipping address
        const shippingValidation =
            validateOrderShippingAddress(shippingAddress);
        if (!shippingValidation.valid) {
            return NextResponse.json(
                {
                    error:
                        shippingValidation.error ||
                        'Invalid shipping address.',
                },
                { status: 400 }
            );
        }

        if (!Array.isArray(items) || items.length === 0) {
            return NextResponse.json(
                {
                    error: 'Order must contain at least one item.',
                },
                { status: 400 }
            );
        }

        if (items.length > 50) {
            return NextResponse.json(
                {
                    error: 'Order cannot contain more than 50 items.',
                },
                { status: 400 }
            );
        }

        // ==========================================
        // VALIDATE ITEMS
        // ==========================================

        const orderItems = items as OrderItemInput[];
        const normalizedItems = new Map<string, number>();

        for (const item of orderItems) {
            if (typeof item.productId !== 'string' || !item.productId) {
                return NextResponse.json(
                    {
                        error: 'Invalid product ID.',
                    },
                    { status: 400 }
                );
            }

            if (
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                return NextResponse.json(
                    {
                        error: 'Invalid product quantity.',
                    },
                    { status: 400 }
                );
            }

            const currentQuantity =
                normalizedItems.get(item.productId) ?? 0;
            const combinedQuantity = currentQuantity + item.quantity;

            if (!Number.isSafeInteger(combinedQuantity)) {
                return NextResponse.json(
                    {
                        error: 'Invalid product quantity.',
                    },
                    { status: 400 }
                );
            }

            normalizedItems.set(item.productId, combinedQuantity);
        }

        const validatedOrderItems: OrderItemInput[] = Array.from(
            normalizedItems.entries()
        ).map(([productId, quantity]) => ({
            productId,
            quantity,
        }));

        // ==========================================
        // GET TRUSTED PRODUCT DATA & PRICES
        // ==========================================

        let subtotal = 0;
        const trustedItems: CheckoutIntentItem[] = [];

        for (const item of validatedOrderItems) {
            const productRef = adminDb
                .collection('products')
                .doc(item.productId);

            const productSnapshot = await productRef.get();

            if (!productSnapshot.exists) {
                return NextResponse.json(
                    {
                        error: 'One of the products is no longer available.',
                    },
                    { status: 400 }
                );
            }

            const productData = productSnapshot.data() as {
                name?: unknown;
                image?: unknown;
                price?: unknown;
                stock?: unknown;
            };

            const name =
                typeof productData.name === 'string'
                    ? productData.name
                    : '';
            const image =
                typeof productData.image === 'string'
                    ? productData.image
                    : '';
            const price = Number(productData.price);
            const stock = Number(productData.stock ?? 0);

            if (!name) {
                return NextResponse.json(
                    {
                        error: 'A product has an invalid name.',
                    },
                    { status: 400 }
                );
            }

            if (!Number.isFinite(price) || price < 0) {
                return NextResponse.json(
                    {
                        error: 'A product has an invalid price.',
                    },
                    { status: 400 }
                );
            }

            if (!Number.isInteger(stock) || stock < 0) {
                return NextResponse.json(
                    {
                        error: 'A product has invalid stock.',
                    },
                    { status: 400 }
                );
            }

            if (stock < item.quantity) {
                return NextResponse.json(
                    {
                        error: `Not enough stock for "${name}". Only ${stock} available.`,
                    },
                    { status: 400 }
                );
            }

            subtotal += price * item.quantity;
            trustedItems.push({
                productId: item.productId,
                name,
                image,
                price,
                quantity: item.quantity,
            });
        }

        // ==========================================
        // SHIPPING & TOTAL
        // ==========================================

        const shipping = 0;
        const total = subtotal + shipping;

        if (!Number.isFinite(total) || total <= 0) {
            return NextResponse.json(
                {
                    error: 'Invalid order total.',
                },
                { status: 400 }
            );
        }

        const amountInPaise = Math.round(total * 100);

        // ==========================================
        // CREATE RAZORPAY ORDER
        // ==========================================

        const order = await razorpay.orders.create({
            amount: amountInPaise,
            currency: 'INR',
            receipt: `pv_${Date.now()}`,
        });

        // ==========================================
        // PERSIST TRUSTED CHECKOUT INTENT
        // ==========================================

        const intentPayload = buildCheckoutIntentPayload({
            razorpayOrderId: order.id,
            userId,
            items: trustedItems,
            customer: {
                name: (customer.name as string).trim(),
                email:
                    decodedToken.email ||
                    (customer.email as string).trim(),
                phone: (customer.phone as string).trim(),
            },
            shippingAddress: {
                addressId: shippingAddress.addressId || null,
                label: shippingAddress.label || null,
                fullName: (
                    shippingAddress.fullName as string
                ).trim(),
                phone: (shippingAddress.phone as string).trim(),
                street: (shippingAddress.street as string).trim(),
                city: (shippingAddress.city as string).trim(),
                state: (shippingAddress.state as string).trim(),
                pinCode: (shippingAddress.pinCode as string).trim(),
            },
            subtotal,
            shipping,
            total,
            amountInPaise,
            currency: 'INR',
        });

        try {
            await adminDb
                .collection('checkoutIntents')
                .doc(order.id)
                .set(intentPayload);
        } catch (persistError) {
            console.error(
                'CRITICAL: Failed to persist checkoutIntent for Razorpay order:',
                order.id,
                persistError
            );

            // Safe recovery: Never return order.id to client if persistence fails!
            return NextResponse.json(
                {
                    error: 'Failed to initialize checkout intent. Please try again.',
                },
                { status: 500 }
            );
        }

        // ==========================================
        // RESPONSE (ONLY RETURNED AFTER PERSISTENCE)
        // ==========================================

        return NextResponse.json({
            id: order.id,
            amount: order.amount,
            currency: order.currency,
        });
    } catch (error) {
        console.error('Razorpay order creation failed:', error);

        return NextResponse.json(
            {
                error: 'Unable to create Razorpay order.',
            },
            {
                status: 500,
            }
        );
    }
}
