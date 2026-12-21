/**
 * Core validation and state synchronization helpers for Pearlvera checkout,
 * user profile backfilling, and order processing.
 *
 * Extracted as pure, deterministic functions to ensure strict testability and
 * consistency between client and server validation paths.
 */

import type { UserAddress, UserProfile } from './userProfile';

export type CheckoutData = {
    fullName: string;
    email: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    pinCode: string;
};

export type CheckoutValidationResult =
    | { success: true; data: CheckoutData }
    | { success: false; error: string };

/**
 * Validates checkout form data before payment initiation.
 * Ensures required delivery address fields are non-empty after trimming,
 * enforces login check, and resolves email fallback from authentication.
 */
export function validateCheckoutSubmission(
    checkoutData: CheckoutData,
    authEmail?: string | null,
    userId?: string | null,
    cartLength?: number
): CheckoutValidationResult {
    if (!userId) {
        return {
            success: false,
            error: 'Please login before placing your order.',
        };
    }

    if (typeof cartLength === 'number' && cartLength === 0) {
        return {
            success: false,
            error: 'Your cart is empty.',
        };
    }

    if (
        !checkoutData.fullName?.trim() ||
        !checkoutData.phone?.trim() ||
        !checkoutData.street?.trim() ||
        !checkoutData.city?.trim() ||
        !checkoutData.state?.trim() ||
        !checkoutData.pinCode?.trim()
    ) {
        return {
            success: false,
            error: 'Please select or complete a delivery address.',
        };
    }

    const resolvedEmail =
        checkoutData.email?.trim() || authEmail?.trim() || '';

    if (!resolvedEmail) {
        return {
            success: false,
            error: 'Please provide a valid email address.',
        };
    }

    const effectiveCheckoutData: CheckoutData = {
        ...checkoutData,
        fullName: checkoutData.fullName.trim(),
        email: resolvedEmail,
        phone: checkoutData.phone.trim(),
        street: checkoutData.street.trim(),
        city: checkoutData.city.trim(),
        state: checkoutData.state.trim(),
        pinCode: checkoutData.pinCode.trim(),
    };

    return { success: true, data: effectiveCheckoutData };
}

export interface ProfileDataLike {
    name?: string | null;
    fullName?: string | null;
    email?: string | null;
    phone?: string | null;
    street?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
    pinCode?: string | null;
    pincode?: string | null;
    [key: string]: unknown;
}

/**
 * Calculates non-destructive prefill updates for CheckoutForm.
 *
 * CRITICAL SAFETY RULE:
 * Only pre-fills fields that are CURRENTLY EMPTY in the form state.
 * Never overwrites user-entered data or pre-selected address fields with empty strings.
 */
export function calculateNonDestructivePrefill(
    current: CheckoutData,
    profile: ProfileDataLike | null | undefined,
    user: { displayName?: string | null; email?: string | null } | null | undefined
): Partial<CheckoutData> {
    const updates: Partial<CheckoutData> = {};

    if (profile) {
        const profileName =
            profile.name || profile.fullName || user?.displayName || '';
        const profileEmail = profile.email || user?.email || '';
        const profilePhone = profile.phone || '';
        const profileStreet = profile.street || profile.address || '';
        const profileCity = profile.city || '';
        const profileState = profile.state || '';
        const profilePinCode =
            profile.pinCode || profile.pincode || '';

        if (!current.fullName && profileName) updates.fullName = profileName;
        if (!current.email && profileEmail) updates.email = profileEmail;
        if (!current.phone && profilePhone) updates.phone = profilePhone;
        if (!current.street && profileStreet) updates.street = profileStreet;
        if (!current.city && profileCity) updates.city = profileCity;
        if (!current.state && profileState) updates.state = profileState;
        if (!current.pinCode && profilePinCode) updates.pinCode = profilePinCode;
    } else if (user) {
        if (!current.fullName && user.displayName) {
            updates.fullName = user.displayName;
        }
        if (!current.email && user.email) {
            updates.email = user.email;
        }
    }

    return updates;
}

/**
 * Evaluates whether an existing Firestore user document requires backfilling
 * missing root fields, and generates the merged profile object without overwriting
 * existing customer data.
 */
export function evaluateProfileBackfill(
    data: Partial<UserProfile> | undefined | null,
    user: {
        uid: string;
        email?: string | null;
        displayName?: string | null;
    }
): {
    needsBackfill: boolean;
    backfillData: Partial<UserProfile>;
    mergedProfile: UserProfile;
} {
    if (!data) {
        const initial: UserProfile = {
            uid: user.uid,
            name: user.displayName || '',
            email: user.email || '',
            phone: '',
            address: '',
            city: '',
            state: '',
            pinCode: '',
            addresses: [],
        };

        return {
            needsBackfill: true,
            backfillData: initial,
            mergedProfile: initial,
        };
    }

    const needsBackfill =
        typeof data.email === 'undefined' ||
        typeof data.name === 'undefined' ||
        typeof data.phone === 'undefined' ||
        typeof data.address === 'undefined' ||
        typeof data.city === 'undefined' ||
        typeof data.state === 'undefined' ||
        typeof data.pinCode === 'undefined' ||
        !Array.isArray(data.addresses);

    const backfillData: Partial<UserProfile> = {
        uid: user.uid,
        name: data.name ?? user.displayName ?? '',
        email: data.email ?? user.email ?? '',
        phone: data.phone ?? '',
        address: data.address ?? '',
        city: data.city ?? '',
        state: data.state ?? '',
        pinCode: data.pinCode ?? '',
        addresses: Array.isArray(data.addresses)
            ? (data.addresses as UserAddress[])
            : [],
    };

    const mergedProfile: UserProfile = {
        uid: user.uid,
        name: data.name ?? user.displayName ?? '',
        email: data.email ?? user.email ?? '',
        phone: data.phone ?? '',
        address: data.address ?? '',
        city: data.city ?? '',
        state: data.state ?? '',
        pinCode: data.pinCode ?? '',
        addresses: Array.isArray(data.addresses)
            ? (data.addresses as UserAddress[])
            : [],
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
    };

    return { needsBackfill, backfillData, mergedProfile };
}

export type FirestoreGetDocFn = (
    ref: unknown
) => Promise<{ exists: () => boolean; data: () => unknown }>;

export type FirestoreSetDocFn = (
    ref: unknown,
    data: Record<string, unknown>,
    options?: { merge?: boolean }
) => Promise<unknown>;

/**
 * Generic profile sync execution helper.
 * Coordinates getDoc/setDoc with evaluateProfileBackfill so the actual
 * asynchronous Firestore lifecycle can be exercised in tests with mocks.
 */
export async function executeProfileSync(
    user: { uid: string; email?: string | null; displayName?: string | null },
    getDocFn: FirestoreGetDocFn,
    setDocFn: FirestoreSetDocFn,
    timestampVal: unknown = 'TIMESTAMP_PLACEHOLDER'
): Promise<{ profile: UserProfile; wasCreated: boolean; wasBackfilled: boolean }> {
    const fakeRef = { path: `users/${user.uid}` };
    const snapshot = await getDocFn(fakeRef);

    if (snapshot.exists()) {
        const data = snapshot.data() as Partial<UserProfile> | undefined;
        const { needsBackfill, backfillData, mergedProfile } =
            evaluateProfileBackfill(data, user);

        if (needsBackfill) {
            await setDocFn(
                fakeRef,
                { ...backfillData, updatedAt: timestampVal } as Record<string, unknown>,
                { merge: true }
            );
        }

        return {
            profile: mergedProfile,
            wasCreated: false,
            wasBackfilled: needsBackfill,
        };
    }

    const { backfillData, mergedProfile } =
        evaluateProfileBackfill(null, user);

    await setDocFn(
        fakeRef,
        {
            ...backfillData,
            createdAt: timestampVal,
            updatedAt: timestampVal,
        } as Record<string, unknown>,
        { merge: true }
    );

    return {
        profile: mergedProfile,
        wasCreated: true,
        wasBackfilled: false,
    };
}

/**
 * Server-side customer payload validation.
 * Matches requirements in app/api/orders/create/route.ts.
 */
export function validateOrderCustomer(customer: unknown): {
    valid: boolean;
    error?: string;
} {
    if (!customer || typeof customer !== 'object') {
        return {
            valid: false,
            error: 'Customer and shipping information are required.',
        };
    }

    const customerData = customer as {
        name?: unknown;
        email?: unknown;
        phone?: unknown;
    };

    if (
        typeof customerData.name !== 'string' ||
        customerData.name.trim().length === 0 ||
        customerData.name.length > 100 ||
        typeof customerData.email !== 'string' ||
        customerData.email.trim().length === 0 ||
        customerData.email.length > 254 ||
        typeof customerData.phone !== 'string' ||
        customerData.phone.trim().length === 0 ||
        customerData.phone.length > 30
    ) {
        return { valid: false, error: 'Invalid customer information.' };
    }

    return { valid: true };
}

/**
 * Server-side shipping address validation.
 * Accepts both saved addresses (with addressId and label) and direct checkout
 * addresses entered by newly registered customers (where addressId and label are null).
 */
export function validateOrderShippingAddress(shippingAddress: unknown): {
    valid: boolean;
    error?: string;
} {
    if (!shippingAddress || typeof shippingAddress !== 'object') {
        return {
            valid: false,
            error: 'Customer and shipping information are required.',
        };
    }

    const shippingAddressData =
        shippingAddress as Record<string, unknown>;

    const requiredShippingFields = [
        'fullName',
        'phone',
        'street',
        'city',
        'state',
        'pinCode',
    ] as const;

    for (const field of requiredShippingFields) {
        const value = shippingAddressData[field];
        if (
            typeof value !== 'string' ||
            value.trim().length === 0 ||
            value.length > 200
        ) {
            return { valid: false, error: 'Invalid shipping address.' };
        }
    }

    if (
        shippingAddressData.addressId !== undefined &&
        shippingAddressData.addressId !== null &&
        typeof shippingAddressData.addressId !== 'string'
    ) {
        return { valid: false, error: 'Invalid shipping address.' };
    }

    if (
        shippingAddressData.label !== undefined &&
        shippingAddressData.label !== null &&
        typeof shippingAddressData.label !== 'string'
    ) {
        return { valid: false, error: 'Invalid shipping address.' };
    }

    return { valid: true };
}

/**
 * Server-side duplicate order detection.
 * Given existing documents matched by Razorpay paymentId query,
 * determines whether the order has already been created.
 */
export function checkDuplicatePaymentOrder(
    existingDocs: Array<{ id: string }> | { empty: boolean; docs: Array<{ id: string }> }
): { isDuplicate: boolean; orderId?: string } {
    if (Array.isArray(existingDocs)) {
        if (existingDocs.length > 0) {
            return { isDuplicate: true, orderId: existingDocs[0].id };
        }
        return { isDuplicate: false };
    }

    if (existingDocs && !existingDocs.empty && existingDocs.docs.length > 0) {
        return { isDuplicate: true, orderId: existingDocs.docs[0].id };
    }

    return { isDuplicate: false };
}

export type PaymentClaimData = {
    paymentId: string;
    orderId: string;
    userId: string;
    razorpayOrderId?: string;
    amount?: number;
    currency?: string;
    status?: string;
    createdAt?: unknown;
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
        return { valid: false, error: 'Payment claim contains invalid order reference.' };
    }

    if (
        typeof claimData.userId === 'string' &&
        claimData.userId !== context.userId
    ) {
        return { valid: false, error: 'Payment claim belongs to a different customer.' };
    }

    if (
        typeof claimData.razorpayOrderId === 'string' &&
        claimData.razorpayOrderId !== context.razorpayOrderId
    ) {
        return { valid: false, error: 'Payment claim order mismatch.' };
    }

    return { valid: true, orderId: claimData.orderId.trim() };
}

/**
 * Generates the deterministic payment claim document payload to be committed
 * atomically within the same Firestore transaction as the order creation.
 */
export function buildPaymentClaimPayload(params: {
    paymentId: string;
    orderId: string;
    userId: string;
    razorpayOrderId: string;
    amount: number;
    currency?: string;
    timestamp: unknown;
}): Record<string, unknown> {
    return {
        paymentId: params.paymentId,
        orderId: params.orderId,
        userId: params.userId,
        razorpayOrderId: params.razorpayOrderId,
        amount: params.amount,
        currency: params.currency || 'INR',
        status: 'completed',
        createdAt: params.timestamp,
    };
}

