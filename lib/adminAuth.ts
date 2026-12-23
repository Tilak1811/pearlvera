import type { DecodedIdToken } from 'firebase-admin/auth';
import {
    verifyAdminBearerToken,
    type AdminAuthResult,
} from './admin';

export type { AdminAuthResult };

/**
 * Shared server-side authorization helper for all Admin API routes.
 * Verifies the Firebase Bearer ID token with revocation checking (`checkRevoked: true`)
 * and requires the `{ admin: true }` custom claim.
 */
export async function requireAdminRequest(
    authorizationHeader: string | null,
    options?: {
        forbiddenError?: string;
        verifyIdToken?: (
            token: string,
            checkRevoked: boolean
        ) => Promise<DecodedIdToken>;
    }
): Promise<AdminAuthResult<DecodedIdToken>> {
    const verifyIdToken =
        options?.verifyIdToken ??
        (async (token: string, checkRevoked: boolean) => {
            const { adminAuth } = await import('@/lib/firebaseAdmin');
            return adminAuth.verifyIdToken(token, checkRevoked);
        });

    return verifyAdminBearerToken({
        authorizationHeader,
        verifyIdToken,
        forbiddenError: options?.forbiddenError,
    });
}
