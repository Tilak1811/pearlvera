export type AdminTokenClaims = {
    admin?: unknown;
    [key: string]: unknown;
};

export type AdminDecodedTokenLike = {
    uid: string;
    admin?: unknown;
};

export type AdminAuthResult<T extends AdminDecodedTokenLike = AdminDecodedTokenLike> =
    | { ok: true; decodedToken: T }
    | { ok: false; status: 401 | 403; error: string };

/**
 * Checks whether Firebase Auth custom claims explicitly grant admin access.
 * Strictly requires boolean `true` so truthy strings or missing claims fail closed.
 */
export function hasAdminClaim(
    claims: AdminTokenClaims | null | undefined
): boolean {
    return claims?.admin === true;
}

/**
 * Safely extracts a Bearer token from an Authorization header.
 * Returns null when absent, malformed, or empty.
 */
export function extractBearerToken(
    authorizationHeader: string | null | undefined
): string | null {
    if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
        return null;
    }

    const token = authorizationHeader.slice(7).trim();
    return token.length > 0 ? token : null;
}

/**
 * Verifies a Firebase Bearer ID token (with revocation checking enabled) and
 * enforces the `{ admin: true }` custom claim. Never exposes raw Firebase errors.
 */
export async function verifyAdminBearerToken<
    T extends AdminDecodedTokenLike = AdminDecodedTokenLike,
>(params: {
    authorizationHeader: string | null;
    verifyIdToken: (token: string, checkRevoked: boolean) => Promise<T>;
    forbiddenError?: string;
}): Promise<AdminAuthResult<T>> {
    const {
        authorizationHeader,
        verifyIdToken,
        forbiddenError = 'Admin authorization required.',
    } = params;

    const idToken = extractBearerToken(authorizationHeader);
    if (!idToken) {
        return {
            ok: false,
            status: 401,
            error: 'Authentication required.',
        };
    }

    let decodedToken: T;
    try {
        decodedToken = await verifyIdToken(idToken, true);
    } catch {
        return {
            ok: false,
            status: 401,
            error: 'Invalid authentication token.',
        };
    }

    if (!hasAdminClaim(decodedToken)) {
        return {
            ok: false,
            status: 403,
            error: forbiddenError,
        };
    }

    return { ok: true, decodedToken };
}
