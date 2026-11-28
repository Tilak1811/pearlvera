import crypto from 'node:crypto';

export const CONTACT_RATE_LIMIT_MAX_REQUESTS = 5;
export const CONTACT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const CONTACT_RATE_LIMIT_COLLECTION = 'contactRateLimits';

export type RateLimitDocument = {
    count: number;
    windowStartMs: number;
    expiresAtMs: number;
    updatedAtMs: number;
};

export type RateLimitTransaction = {
    get: (ref: RateLimitDocRef) => Promise<RateLimitDocSnapshot>;
    set: (ref: RateLimitDocRef, data: RateLimitDocument) => void;
};

export type RateLimitDocSnapshot = {
    exists: boolean;
    data: () => Partial<RateLimitDocument> | undefined;
};

export type RateLimitDocRef = unknown;

export type RateLimitFirestoreLike = {
    collection: (name: string) => {
        doc: (id: string) => RateLimitDocRef;
    };
    runTransaction: <T>(
        updateFunction: (transaction: RateLimitTransaction) => Promise<T>
    ) => Promise<T>;
};

export type RateLimitResult = {
    allowed: boolean;
    limit: number;
    remaining: number;
    retryAfterSeconds: number;
    resetAtMs: number;
};

/**
 * Extracts the client IP for Netlify and local environments.
 * Prefers Netlify's edge-injected `x-nf-client-connection-ip` header so
 * client-supplied `x-forwarded-for` values cannot spoof identity on Netlify.
 */
export function extractClientIp(
    headers: Pick<Headers, 'get'>
): string {
    const netlifyIp = headers.get('x-nf-client-connection-ip')?.trim();
    if (netlifyIp) {
        return netlifyIp;
    }

    const forwardedFor = headers.get('x-forwarded-for');
    if (forwardedFor) {
        const firstIp = forwardedFor.split(',')[0]?.trim();
        if (firstIp) {
            return firstIp;
        }
    }

    const realIp = headers.get('x-real-ip')?.trim();
    if (realIp) {
        return realIp;
    }

    return 'unknown';
}

/**
 * Derives an irreversible, anonymous Firestore document ID from the client IP
 * using HMAC-SHA256 and a dedicated server-only secret.
 */
export function deriveRateLimitDocId(
    clientIp: string,
    secret: string
): string {
    if (!secret || !secret.trim()) {
        throw new Error('CONTACT_RATE_LIMIT_SECRET is not configured.');
    }

    return crypto
        .createHmac('sha256', secret)
        .update(clientIp)
        .digest('hex');
}

/**
 * Atomically checks and increments the contact form rate limit inside a
 * Firestore transaction. Never stores raw IP addresses in Firestore.
 */
export async function consumeContactRateLimit(params: {
    db: RateLimitFirestoreLike;
    clientIp: string;
    secret: string;
    maxRequests?: number;
    windowMs?: number;
    nowMs?: number;
}): Promise<RateLimitResult> {
    const {
        db,
        clientIp,
        secret,
        maxRequests = CONTACT_RATE_LIMIT_MAX_REQUESTS,
        windowMs = CONTACT_RATE_LIMIT_WINDOW_MS,
        nowMs = Date.now(),
    } = params;

    const docId = deriveRateLimitDocId(clientIp, secret);
    const docRef = db
        .collection(CONTACT_RATE_LIMIT_COLLECTION)
        .doc(docId);

    return db.runTransaction(async (tx) => {
        const snap = await tx.get(docRef);
        const existing = snap.exists ? snap.data() : undefined;

        const existingWindowStart =
            typeof existing?.windowStartMs === 'number'
                ? existing.windowStartMs
                : 0;
        const existingCount =
            typeof existing?.count === 'number'
                ? existing.count
                : 0;

        const isExpired =
            !snap.exists ||
            nowMs >= existingWindowStart + windowMs;

        if (isExpired) {
            const resetAtMs = nowMs + windowMs;
            tx.set(docRef, {
                count: 1,
                windowStartMs: nowMs,
                expiresAtMs: resetAtMs,
                updatedAtMs: nowMs,
            });

            return {
                allowed: true,
                limit: maxRequests,
                remaining: Math.max(0, maxRequests - 1),
                retryAfterSeconds: 0,
                resetAtMs,
            };
        }

        const resetAtMs = existingWindowStart + windowMs;

        if (existingCount >= maxRequests) {
            const retryAfterSeconds = Math.max(
                1,
                Math.ceil((resetAtMs - nowMs) / 1000)
            );

            return {
                allowed: false,
                limit: maxRequests,
                remaining: 0,
                retryAfterSeconds,
                resetAtMs,
            };
        }

        const nextCount = existingCount + 1;
        tx.set(docRef, {
            count: nextCount,
            windowStartMs: existingWindowStart,
            expiresAtMs: resetAtMs,
            updatedAtMs: nowMs,
        });

        return {
            allowed: true,
            limit: maxRequests,
            remaining: Math.max(0, maxRequests - nextCount),
            retryAfterSeconds: 0,
            resetAtMs,
        };
    });
}
