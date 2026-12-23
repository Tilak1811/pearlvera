export type VerifiedTokenLike = {
    uid: string;
};

export type ServerAuthResult<T extends VerifiedTokenLike = VerifiedTokenLike> =
    | { ok: true; decodedToken: T; uid: string }
    | { ok: false; status: 401; error: string };

/**
 * Strictly extracts a Firebase Bearer ID token from an Authorization header.
 * Rejects missing, malformed, empty, or whitespace-only tokens.
 */
export function extractStrictBearerToken(
    authorizationHeader: string | null | undefined
): string | null {
    if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
        return null;
    }

    const token = authorizationHeader.slice(7).trim();
    if (!token || /\s/.test(token)) {
        return null;
    }

    return token;
}

/**
 * Verifies a Firebase Bearer ID token with revocation checking (`checkRevoked: true`).
 * Returns a generic 401 error on any failure and never logs raw Firebase SDK errors.
 */
export async function verifyBearerIdToken<
    T extends VerifiedTokenLike = VerifiedTokenLike,
>(params: {
    authorizationHeader: string | null;
    verifyIdToken: (token: string, checkRevoked: boolean) => Promise<T>;
}): Promise<ServerAuthResult<T>> {
    const { authorizationHeader, verifyIdToken } = params;

    const idToken = extractStrictBearerToken(authorizationHeader);
    if (!idToken) {
        return {
            ok: false,
            status: 401,
            error: 'Authentication required.',
        };
    }

    try {
        const decodedToken = await verifyIdToken(idToken, true);
        return {
            ok: true,
            decodedToken,
            uid: decodedToken.uid,
        };
    } catch {
        return {
            ok: false,
            status: 401,
            error: 'Invalid authentication token.',
        };
    }
}
