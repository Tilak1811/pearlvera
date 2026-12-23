import type { DecodedIdToken } from 'firebase-admin/auth';
import {
    verifyBearerIdToken,
    type ServerAuthResult,
} from './bearerAuth';

export type { ServerAuthResult };

/**
 * Shared server-side authentication helper for customer-facing protected API routes.
 * Strictly validates the Bearer header and enforces Firebase token revocation checking
 * (`verifyIdToken(idToken, true)`). Admin claim authorization remains separate in `lib/adminAuth.ts`.
 */
export async function requireAuthenticatedUser(
    authorizationHeader: string | null,
    options?: {
        verifyIdToken?: (
            token: string,
            checkRevoked: boolean
        ) => Promise<DecodedIdToken>;
    }
): Promise<ServerAuthResult<DecodedIdToken>> {
    const verifyIdToken =
        options?.verifyIdToken ??
        (async (token: string, checkRevoked: boolean) => {
            const { adminAuth } = await import('@/lib/firebaseAdmin');
            return adminAuth.verifyIdToken(token, checkRevoked);
        });

    return verifyBearerIdToken({
        authorizationHeader,
        verifyIdToken,
    });
}
