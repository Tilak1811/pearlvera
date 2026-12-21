import { FieldValue } from 'firebase-admin/firestore';

export interface CheckoutIntentItem {
    productId: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
}

export interface CheckoutIntentCustomer {
    name: string;
    email: string;
    phone: string;
}

export interface CheckoutIntentShippingAddress {
    addressId?: string | null;
    label?: string | null;
    fullName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    pinCode: string;
}

export interface CheckoutIntent {
    id: string; // razorpayOrderId
    userId: string;
    items: CheckoutIntentItem[];
    customer: CheckoutIntentCustomer;
    shippingAddress: CheckoutIntentShippingAddress;
    subtotal: number;
    shipping: number;
    total: number;
    amountInPaise: number;
    currency: string;
    status: 'pending' | 'fulfilled' | 'failed' | 'expired';
    orderId?: string | null;
    razorpayPaymentId?: string | null;
    fulfilledBy?: 'client' | 'webhook';
    failureReason?: string | null;
    createdAt?: unknown;
    updatedAt?: unknown;
    expiresAt?: unknown;
}

export interface FulfillmentContext {
    razorpayPaymentId: string;
    razorpayOrderId: string;
    userId?: string | null; // Known from JWT in client route; null in webhook
    paymentAmountPaise: number;
    paymentCurrency: string;
    source: 'client' | 'webhook';
}

export type FulfillmentResult =
    | {
          success: true;
          orderId: string;
          alreadyFulfilled: boolean;
      }
    | {
          success: false;
          error: string;
          code:
              | 'CLAIM_MISMATCH'
              | 'INTENT_NOT_FOUND'
              | 'INTENT_CORRUPT'
              | 'USER_MISMATCH'
              | 'ORDER_MISMATCH'
              | 'AMOUNT_MISMATCH'
              | 'CURRENCY_MISMATCH'
              | 'INSUFFICIENT_STOCK'
              | 'TRANSACTION_FAILED';
          reconciliationCaseId?: string;
          refundStatus?: 'refunded' | 'failed' | 'not_applicable';
          details?: unknown;
      };

export type TransactionExecutionResult =
    | {
          status: 'fulfilled';
          orderId: string;
      }
    | {
          status: 'already_fulfilled';
          orderId: string;
      }
    | {
          status: 'claim_mismatch';
          error: string;
      }
    | {
          status: 'insufficient_stock';
          outOfStockItem: string;
          details: string;
      };

export type RazorpayClientLike = {
    payments?: {
        refund?: (
            paymentId: string,
            options: { amount: number; notes: Record<string, string> }
        ) => Promise<{ id: string }>;
    };
};

/**
 * Validates an existing deterministic payment claim document against the incoming request context.
 * Enforces that:
 * 1. The claim has a valid orderId.
 * 2. The claim belongs to the same authenticated userId (cross-user hijacking prevention).
 * 3. The claim belongs to the same razorpayOrderId (cross-order reuse prevention).
 */
export function validatePaymentClaim(
    claim: unknown,
    context: {
        paymentId: string;
        userId: string;
        razorpayOrderId: string;
    }
): { valid: boolean; orderId?: string; error?: string } {
    if (!claim || typeof claim !== 'object') {
        return { valid: false, error: 'Payment claim is invalid.' };
    }

    const claimData = claim as Record<string, unknown>;

    if (
        typeof claimData.orderId !== 'string' ||
        !claimData.orderId.trim()
    ) {
        return {
            valid: false,
            error: 'Payment claim contains invalid order reference.',
        };
    }

    if (
        typeof claimData.userId === 'string' &&
        claimData.userId !== context.userId
    ) {
        return {
            valid: false,
            error: 'Payment claim belongs to a different customer.',
        };
    }

    if (
        typeof claimData.razorpayOrderId === 'string' &&
        claimData.razorpayOrderId !== context.razorpayOrderId
    ) {
        return {
            valid: false,
            error: 'Payment claim order mismatch.',
        };
    }

    return { valid: true, orderId: claimData.orderId.trim() };
}

/**
 * Server-side duplicate order detection.
 * Given existing documents matched by Razorpay paymentId query,
 * determines whether the order has already been created.
 */
export function checkDuplicatePaymentOrder(
    existingDocs:
        | Array<{ id: string }>
        | { empty: boolean; docs: Array<{ id: string }> }
): { isDuplicate: boolean; orderId?: string } {
    if (Array.isArray(existingDocs)) {
        if (existingDocs.length > 0) {
            return { isDuplicate: true, orderId: existingDocs[0].id };
        }
        return { isDuplicate: false };
    }

    if (
        existingDocs &&
        !existingDocs.empty &&
        existingDocs.docs.length > 0
    ) {
        return { isDuplicate: true, orderId: existingDocs.docs[0].id };
    }

    return { isDuplicate: false };
}

export const PRODUCT_UNAVAILABLE_ERROR =
    'One of the products is no longer available.';

export type CheckoutProductValidationResult =
    | {
          valid: true;
          product: {
              name: string;
              image: string;
              price: number;
              stock: number;
          };
      }
    | {
          valid: false;
          reason: 'UNAVAILABLE' | 'INVALID_PRODUCT' | 'INSUFFICIENT_STOCK';
          error: string;
      };

/**
 * Validates that a product ID is a non-empty, safe Firestore document ID
 * (rejecting path separators, surrounding whitespace, oversized IDs, and
 * Firestore reserved `__*__` IDs).
 */
export function isValidProductId(productId: unknown): productId is string {
    return (
        typeof productId === 'string' &&
        productId.length > 0 &&
        productId === productId.trim() &&
        productId.length <= 200 &&
        !productId.includes('/') &&
        !(productId.startsWith('__') && productId.endsWith('__'))
    );
}

/**
 * Validates a Firestore product record for checkout and order fulfillment.
 * - Rejects missing documents and explicitly hidden products (`visible === false`)
 *   using the exact same safe error message so callers cannot probe hidden IDs.
 * - Preserves legacy products where `visible` is missing (`undefined`).
 * - Validates name, authoritative price, and integer stock server-side.
 */
export function validateProductForCheckout(
    productData: unknown,
    requestedQuantity: number
): CheckoutProductValidationResult {
    if (!productData || typeof productData !== 'object') {
        return {
            valid: false,
            reason: 'UNAVAILABLE',
            error: PRODUCT_UNAVAILABLE_ERROR,
        };
    }

    const data = productData as {
        name?: unknown;
        image?: unknown;
        price?: unknown;
        stock?: unknown;
        visible?: unknown;
    };

    if (data.visible === false) {
        return {
            valid: false,
            reason: 'UNAVAILABLE',
            error: PRODUCT_UNAVAILABLE_ERROR,
        };
    }

    const name = typeof data.name === 'string' ? data.name : '';
    const image = typeof data.image === 'string' ? data.image : '';
    const price = Number(data.price);
    const stock = Number(data.stock ?? 0);

    if (!name) {
        return {
            valid: false,
            reason: 'INVALID_PRODUCT',
            error: 'A product has an invalid name.',
        };
    }

    if (!Number.isFinite(price) || price < 0) {
        return {
            valid: false,
            reason: 'INVALID_PRODUCT',
            error: 'A product has an invalid price.',
        };
    }

    if (!Number.isInteger(stock) || stock < 0) {
        return {
            valid: false,
            reason: 'INVALID_PRODUCT',
            error: 'A product has invalid stock.',
        };
    }

    if (stock < requestedQuantity) {
        return {
            valid: false,
            reason: 'INSUFFICIENT_STOCK',
            error: `Not enough stock for "${name}". Only ${stock} available.`,
        };
    }

    return {
        valid: true,
        product: { name, image, price, stock },
    };
}

/**
 * Validates a retrieved checkout intent against the fulfillment context.
 * Guarantees that payment amounts, currency, customer ownership, and item lists match.
 */
export function validateCheckoutIntent(
    intent: unknown,
    context: {
        razorpayOrderId: string;
        userId?: string | null;
        expectedAmountPaise?: number;
        expectedCurrency?: string;
    }
): {
    valid: boolean;
    intent?: CheckoutIntent;
    error?: string;
    code?:
        | 'INTENT_CORRUPT'
        | 'ORDER_MISMATCH'
        | 'USER_MISMATCH'
        | 'AMOUNT_MISMATCH'
        | 'CURRENCY_MISMATCH';
} {
    if (!intent || typeof intent !== 'object') {
        return {
            valid: false,
            error: 'Checkout intent is missing or invalid.',
            code: 'INTENT_CORRUPT',
        };
    }

    const intentData = intent as Partial<CheckoutIntent>;

    if (intentData.id !== context.razorpayOrderId) {
        return {
            valid: false,
            error: 'Checkout intent order ID mismatch.',
            code: 'ORDER_MISMATCH',
        };
    }

    if (
        typeof intentData.userId !== 'string' ||
        !intentData.userId.trim() ||
        !Array.isArray(intentData.items) ||
        intentData.items.length === 0 ||
        typeof intentData.total !== 'number' ||
        intentData.total <= 0 ||
        typeof intentData.amountInPaise !== 'number' ||
        intentData.amountInPaise <= 0
    ) {
        return {
            valid: false,
            error: 'Checkout intent payload contains invalid or corrupt data.',
            code: 'INTENT_CORRUPT',
        };
    }

    // Cross-user hijacking prevention (if caller context has an authenticated userId)
    if (context.userId && intentData.userId !== context.userId) {
        return {
            valid: false,
            error: 'Checkout intent belongs to a different customer.',
            code: 'USER_MISMATCH',
        };
    }

    if (
        context.expectedAmountPaise !== undefined &&
        intentData.amountInPaise !== context.expectedAmountPaise
    ) {
        return {
            valid: false,
            error: `Payment amount (${context.expectedAmountPaise} paise) does not match checkout intent (${intentData.amountInPaise} paise).`,
            code: 'AMOUNT_MISMATCH',
        };
    }

    if (
        context.expectedCurrency !== undefined &&
        intentData.currency !== context.expectedCurrency
    ) {
        return {
            valid: false,
            error: `Payment currency (${context.expectedCurrency}) does not match checkout intent (${intentData.currency}).`,
            code: 'CURRENCY_MISMATCH',
        };
    }

    return {
        valid: true,
        intent: intentData as CheckoutIntent,
    };
}

/**
 * Checks whether an intent is past its TTL expiration timestamp.
 */
export function isIntentExpired(
    intent: CheckoutIntent,
    referenceDate: Date = new Date()
): boolean {
    if (!intent.expiresAt) return false;
    let expiresDate: Date;
    if (
        typeof (intent.expiresAt as { toDate?: () => Date }).toDate ===
        'function'
    ) {
        expiresDate = (intent.expiresAt as { toDate: () => Date }).toDate();
    } else if (intent.expiresAt instanceof Date) {
        expiresDate = intent.expiresAt;
    } else if (
        typeof intent.expiresAt === 'string' ||
        typeof intent.expiresAt === 'number'
    ) {
        expiresDate = new Date(intent.expiresAt);
    } else {
        return false;
    }
    return referenceDate.getTime() > expiresDate.getTime();
}

/**
 * Builds a validated, trusted checkout intent payload to be persisted before
 * payment initiation.
 */
export function buildCheckoutIntentPayload(params: {
    razorpayOrderId: string;
    userId: string;
    items: CheckoutIntentItem[];
    customer: CheckoutIntentCustomer;
    shippingAddress: CheckoutIntentShippingAddress;
    subtotal: number;
    shipping: number;
    total: number;
    amountInPaise: number;
    currency?: string;
    createdAt?: unknown;
    expiresAt?: unknown;
}): CheckoutIntent {
    return {
        id: params.razorpayOrderId,
        userId: params.userId,
        items: params.items,
        customer: params.customer,
        shippingAddress: params.shippingAddress,
        subtotal: params.subtotal,
        shipping: params.shipping,
        total: params.total,
        amountInPaise: params.amountInPaise,
        currency: params.currency || 'INR',
        status: 'pending',
        createdAt: params.createdAt || FieldValue.serverTimestamp(),
        updatedAt: params.createdAt || FieldValue.serverTimestamp(),
        expiresAt:
            params.expiresAt ||
            new Date(Date.now() + 60 * 60 * 1000), // Default 60-minute window
    };
}

/**
 * Executes the atomic Firestore transaction callback for order fulfillment.
 *
 * CRITICAL SAFETY RULES:
 * 1. Checks paymentClaims/{paymentId} atomically first.
 * 2. Checks checkoutIntents/{razorpayOrderId} atomically second.
 * 3. Reads product inventory. If stock is insufficient, returns { status: 'insufficient_stock' }
 *    WITHOUT throwing an error or committing partial writes.
 * 4. NEVER calls Razorpay network APIs inside this callback.
 */
export async function executeFulfillmentTransaction(
    transaction: FirebaseFirestore.Transaction,
    adminDb: FirebaseFirestore.Firestore,
    context: FulfillmentContext,
    intent: CheckoutIntent
): Promise<TransactionExecutionResult> {
    const claimRef = adminDb
        .collection('paymentClaims')
        .doc(context.razorpayPaymentId);

    const claimSnap = await transaction.get(claimRef);

    if (claimSnap.exists) {
        const claimData = claimSnap.data();
        const claimValidation = validatePaymentClaim(claimData, {
            paymentId: context.razorpayPaymentId,
            userId: context.userId || (claimData?.userId as string),
            razorpayOrderId: context.razorpayOrderId,
        });

        if (!claimValidation.valid) {
            return {
                status: 'claim_mismatch',
                error:
                    claimValidation.error ||
                    'Payment claim validation failed.',
            };
        }

        const existingOrderRef = adminDb
            .collection('orders')
            .doc(claimValidation.orderId!);

        const existingOrderSnap = await transaction.get(existingOrderRef);

        if (
            existingOrderSnap.exists &&
            existingOrderSnap.data()?.paymentId === context.razorpayPaymentId
        ) {
            return {
                status: 'already_fulfilled',
                orderId: claimValidation.orderId!,
            };
        }

        return {
            status: 'claim_mismatch',
            error: 'Referenced order for existing payment claim could not be verified.',
        };
    }

    // Fallback for legacy orders created before paymentClaims collection
    const legacyOrdersSnap = await transaction.get(
        adminDb
            .collection('orders')
            .where('paymentId', '==', context.razorpayPaymentId)
            .limit(1)
    );

    const duplicateCheck = checkDuplicatePaymentOrder(legacyOrdersSnap);
    if (duplicateCheck.isDuplicate) {
        transaction.set(claimRef, {
            paymentId: context.razorpayPaymentId,
            orderId: duplicateCheck.orderId!,
            userId: intent.userId,
            razorpayOrderId: context.razorpayOrderId,
            amount: context.paymentAmountPaise,
            currency: context.paymentCurrency,
            claimedBy: context.source,
            status: 'completed',
            createdAt: FieldValue.serverTimestamp(),
        });

        return {
            status: 'already_fulfilled',
            orderId: duplicateCheck.orderId!,
        };
    }

    // Verify intent state inside the transaction
    const intentRef = adminDb
        .collection('checkoutIntents')
        .doc(context.razorpayOrderId);

    const intentSnap = await transaction.get(intentRef);

    if (intentSnap.exists) {
        const freshIntentData = intentSnap.data() as CheckoutIntent;
        if (freshIntentData.status === 'fulfilled' && freshIntentData.orderId) {
            return {
                status: 'already_fulfilled',
                orderId: freshIntentData.orderId,
            };
        }
    }

    // Read and verify inventory for all intent items
    const productSnapshots: Array<{
        ref: FirebaseFirestore.DocumentReference;
        currentStock: number;
        requestedQuantity: number;
        name: string;
    }> = [];

    for (const item of intent.items) {
        const productRef = adminDb.collection('products').doc(item.productId);
        const productSnap = await transaction.get(productRef);

        const productValidation = validateProductForCheckout(
            productSnap.exists ? productSnap.data() : undefined,
            item.quantity
        );

        if (!productValidation.valid) {
            if (productValidation.reason === 'UNAVAILABLE') {
                return {
                    status: 'insufficient_stock',
                    outOfStockItem: item.productId,
                    details: PRODUCT_UNAVAILABLE_ERROR,
                };
            }

            const productData = productSnap.data() as {
                stock?: unknown;
                name?: unknown;
            };
            const currentStock = Number(productData?.stock ?? 0);
            const displayName = String(productData?.name || item.name);

            return {
                status: 'insufficient_stock',
                outOfStockItem: displayName,
                details:
                    productValidation.reason === 'INSUFFICIENT_STOCK'
                        ? `Insufficient stock for "${displayName}". Requested: ${item.quantity}, Available: ${currentStock}.`
                        : productValidation.error,
            };
        }

        productSnapshots.push({
            ref: productRef,
            currentStock: productValidation.product.stock,
            requestedQuantity: item.quantity,
            name: productValidation.product.name,
        });
    }

    // ----------------------------------------------------
    // ALL VALIDATIONS PASSED: EXECUTE ATOMIC WRITES
    // ----------------------------------------------------

    // 1. Decrement inventory
    for (const p of productSnapshots) {
        transaction.update(p.ref, {
            stock: p.currentStock - p.requestedQuantity,
        });
    }

    // 2. Create authoritative order document
    const orderRef = adminDb.collection('orders').doc();

    const orderDoc = {
        userId: intent.userId,
        customer: intent.customer,
        shippingAddress: intent.shippingAddress,
        items: intent.items,
        subtotal: intent.subtotal,
        shipping: intent.shipping,
        total: intent.total,
        paymentMethod: 'Razorpay',
        paymentId: context.razorpayPaymentId,
        razorpayOrderId: context.razorpayOrderId,
        status: 'Processing',
        fulfilledBy: context.source,
        createdAt: FieldValue.serverTimestamp(),
    };

    transaction.set(orderRef, orderDoc);

    // 3. Create payment claim document
    transaction.set(claimRef, {
        paymentId: context.razorpayPaymentId,
        orderId: orderRef.id,
        userId: intent.userId,
        razorpayOrderId: context.razorpayOrderId,
        amount: context.paymentAmountPaise,
        currency: context.paymentCurrency,
        claimedBy: context.source,
        status: 'completed',
        createdAt: FieldValue.serverTimestamp(),
    });

    // 4. Update checkout intent to fulfilled
    transaction.update(intentRef, {
        status: 'fulfilled',
        orderId: orderRef.id,
        razorpayPaymentId: context.razorpayPaymentId,
        fulfilledBy: context.source,
        updatedAt: FieldValue.serverTimestamp(),
    });

    return {
        status: 'fulfilled',
        orderId: orderRef.id,
    };
}

/**
 * Initiates an idempotent refund outside of any Firestore transaction
 * and records the reconciliation status.
 */
export async function processRefundSafely(
    razorpayClient: RazorpayClientLike,
    adminDb: FirebaseFirestore.Firestore,
    params: {
        paymentId: string;
        razorpayOrderId: string;
        amountPaise: number;
        reason: string;
    }
): Promise<{ success: boolean; refundId?: string; error?: string }> {
    const caseRef = adminDb
        .collection('reconciliationCases')
        .doc(params.paymentId);

    const existingCaseSnap = await caseRef.get();
    if (
        existingCaseSnap.exists &&
        existingCaseSnap.data()?.refundStatus === 'refunded' &&
        existingCaseSnap.data()?.refundId
    ) {
        return {
            success: true,
            refundId: existingCaseSnap.data()?.refundId as string,
        };
    }

    try {
        if (!razorpayClient?.payments?.refund) {
            throw new Error('Razorpay refund API client is not configured.');
        }

        const refundResponse = await razorpayClient.payments.refund(
            params.paymentId,
            {
                amount: params.amountPaise,
                notes: {
                    reason: params.reason,
                    razorpayOrderId: params.razorpayOrderId,
                },
            }
        );

        await caseRef.set(
            {
                status: 'refunded',
                refundStatus: 'refunded',
                refundId: refundResponse.id,
                refundedAt: FieldValue.serverTimestamp(),
                updatedAt: FieldValue.serverTimestamp(),
            },
            { merge: true }
        );

        return {
            success: true,
            refundId: refundResponse.id,
        };
    } catch (refundError) {
        const errorMsg =
            refundError instanceof Error
                ? refundError.message
                : 'Automated refund failed.';

        console.error(
            'Automated refund failed for payment:',
            params.paymentId,
            refundError
        );

        await caseRef.set(
            {
                status: 'manual_intervention_required',
                refundStatus: 'failed',
                refundError: errorMsg,
                updatedAt: FieldValue.serverTimestamp(),
            },
            { merge: true }
        );

        return {
            success: false,
            error: errorMsg,
        };
    }
}

/**
 * Shared order fulfillment orchestrator.
 * Used by both POST /api/orders/create (client callback) and POST /api/razorpay/webhook (recovery).
 *
 * Guarantees:
 * 1. Atomically fulfills the order or returns already-fulfilled existing order.
 * 2. On inventory exhaustion, aborts transaction without order creation, logs reconciliation,
 *    and issues safe idempotent refund outside transaction.
 * 3. Never trusts client/webhook prices or quantities.
 */
export async function fulfillOrder(
    adminDb: FirebaseFirestore.Firestore,
    razorpayClient: RazorpayClientLike,
    context: FulfillmentContext
): Promise<FulfillmentResult> {
    if (context.paymentCurrency !== 'INR') {
        return {
            success: false,
            error: 'Payment currency must be INR.',
            code: 'CURRENCY_MISMATCH',
        };
    }

    // 1. Fast-path check: existing payment claim
    const claimRef = adminDb
        .collection('paymentClaims')
        .doc(context.razorpayPaymentId);

    const claimSnap = await claimRef.get();
    if (claimSnap.exists) {
        const claimData = claimSnap.data();
        const claimValidation = validatePaymentClaim(claimData, {
            paymentId: context.razorpayPaymentId,
            userId: context.userId || (claimData?.userId as string),
            razorpayOrderId: context.razorpayOrderId,
        });

        if (!claimValidation.valid) {
            return {
                success: false,
                error:
                    claimValidation.error ||
                    'Payment claim validation failed.',
                code: 'CLAIM_MISMATCH',
            };
        }

        const existingOrderSnap = await adminDb
            .collection('orders')
            .doc(claimValidation.orderId!)
            .get();

        if (
            existingOrderSnap.exists &&
            existingOrderSnap.data()?.paymentId === context.razorpayPaymentId
        ) {
            return {
                success: true,
                orderId: claimValidation.orderId!,
                alreadyFulfilled: true,
            };
        }
    }

    // 2. Fetch and validate checkout intent
    const intentRef = adminDb
        .collection('checkoutIntents')
        .doc(context.razorpayOrderId);

    const intentSnap = await intentRef.get();

    if (!intentSnap.exists) {
        console.error(
            'Missing checkout intent for payment:',
            context.razorpayPaymentId,
            context.razorpayOrderId
        );

        // Record reconciliation case for untracked payment
        await adminDb
            .collection('reconciliationCases')
            .doc(context.razorpayPaymentId)
            .set(
                {
                    paymentId: context.razorpayPaymentId,
                    razorpayOrderId: context.razorpayOrderId,
                    userId: context.userId || 'unknown',
                    amount: context.paymentAmountPaise,
                    currency: context.paymentCurrency,
                    reason: 'MISSING_CHECKOUT_INTENT',
                    status: 'manual_intervention_required',
                    source: context.source,
                    createdAt: FieldValue.serverTimestamp(),
                    updatedAt: FieldValue.serverTimestamp(),
                },
                { merge: true }
            );

        return {
            success: false,
            error: 'Checkout intent was not found for this payment order.',
            code: 'INTENT_NOT_FOUND',
            reconciliationCaseId: context.razorpayPaymentId,
        };
    }

    const intentValidation = validateCheckoutIntent(intentSnap.data(), {
        razorpayOrderId: context.razorpayOrderId,
        userId: context.userId,
        expectedAmountPaise: context.paymentAmountPaise,
        expectedCurrency: context.paymentCurrency,
    });

    if (!intentValidation.valid || !intentValidation.intent) {
        console.error(
            'Corrupt or mismatched checkout intent:',
            intentValidation.error,
            context
        );

        await adminDb
            .collection('reconciliationCases')
            .doc(context.razorpayPaymentId)
            .set(
                {
                    paymentId: context.razorpayPaymentId,
                    razorpayOrderId: context.razorpayOrderId,
                    userId: context.userId || 'unknown',
                    amount: context.paymentAmountPaise,
                    currency: context.paymentCurrency,
                    reason:
                        intentValidation.code || 'INVALID_CHECKOUT_INTENT',
                    error: intentValidation.error,
                    status: 'manual_intervention_required',
                    source: context.source,
                    createdAt: FieldValue.serverTimestamp(),
                    updatedAt: FieldValue.serverTimestamp(),
                },
                { merge: true }
            );

        return {
            success: false,
            error:
                intentValidation.error ||
                'Checkout intent validation failed.',
            code: intentValidation.code || 'INTENT_CORRUPT',
            reconciliationCaseId: context.razorpayPaymentId,
        };
    }

    const intent = intentValidation.intent;

    // Check if intent is already marked fulfilled
    if (intent.status === 'fulfilled' && intent.orderId) {
        const orderSnap = await adminDb
            .collection('orders')
            .doc(intent.orderId)
            .get();

        if (
            orderSnap.exists &&
            orderSnap.data()?.paymentId === context.razorpayPaymentId
        ) {
            return {
                success: true,
                orderId: intent.orderId,
                alreadyFulfilled: true,
            };
        }
    }

    // Intent expiry check:
    // If expired, but payment was legitimately captured by Razorpay, do NOT simply drop
    // the payment. Proceed with recovery fulfillment; if stock is unavailable, refund safely.
    if (isIntentExpired(intent)) {
        console.warn(
            'Checkout intent is past expiration timestamp, proceeding with capture recovery:',
            intent.id
        );
    }

    // 3. Execute atomic transaction
    let txResult: TransactionExecutionResult;

    try {
        txResult = await adminDb.runTransaction(async (transaction) => {
            return executeFulfillmentTransaction(
                transaction,
                adminDb,
                context,
                intent
            );
        });
    } catch (txError) {
        console.error(
            'Fulfillment transaction execution failed:',
            txError
        );

        return {
            success: false,
            error: 'Fulfillment transaction failed. Please retry.',
            code: 'TRANSACTION_FAILED',
        };
    }

    if (txResult.status === 'fulfilled') {
        return {
            success: true,
            orderId: txResult.orderId,
            alreadyFulfilled: false,
        };
    }

    if (txResult.status === 'already_fulfilled') {
        return {
            success: true,
            orderId: txResult.orderId,
            alreadyFulfilled: true,
        };
    }

    if (txResult.status === 'claim_mismatch') {
        return {
            success: false,
            error: txResult.error,
            code: 'CLAIM_MISMATCH',
        };
    }

    // 4. Insufficient inventory: Transaction aborted cleanly without writes.
    // Record failure status and process safe refund outside the transaction.
    console.error(
        'Inventory exhausted during checkout fulfillment:',
        txResult.details
    );

    // Update intent status to failed in a separate write
    await intentRef.set(
        {
            status: 'failed',
            failureReason: txResult.details,
            updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
    );

    // Record reconciliation case in a separate write
    await adminDb
        .collection('reconciliationCases')
        .doc(context.razorpayPaymentId)
        .set(
            {
                paymentId: context.razorpayPaymentId,
                razorpayOrderId: context.razorpayOrderId,
                userId: intent.userId,
                reason: 'INSUFFICIENT_STOCK',
                details: txResult.details,
                outOfStockItem: txResult.outOfStockItem,
                amount: context.paymentAmountPaise,
                currency: context.paymentCurrency,
                status: 'pending_refund',
                source: context.source,
                createdAt: FieldValue.serverTimestamp(),
                updatedAt: FieldValue.serverTimestamp(),
            },
            { merge: true }
        );

    // Initiate refund safely outside transaction
    const refundResult = await processRefundSafely(
        razorpayClient,
        adminDb,
        {
            paymentId: context.razorpayPaymentId,
            razorpayOrderId: context.razorpayOrderId,
            amountPaise: context.paymentAmountPaise,
            reason: `Order could not be fulfilled: ${txResult.details}`,
        }
    );

    return {
        success: false,
        error: `One or more items in your order are out of stock (${txResult.outOfStockItem}). A full refund has been initiated.`,
        code: 'INSUFFICIENT_STOCK',
        reconciliationCaseId: context.razorpayPaymentId,
        refundStatus: refundResult.success ? 'refunded' : 'failed',
        details: txResult.details,
    };
}
