import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
    extractStrictBearerToken,
    verifyBearerIdToken,
} from '../lib/bearerAuth.ts';

describe('Customer API Bearer authentication & revocation (lib/bearerAuth.ts)', () => {
    it('accepts valid active tokens, passes checkRevoked=true, and returns verified UID', async () => {
        let receivedToken = '';
        let receivedCheckRevoked = false;

        const result = await verifyBearerIdToken({
            authorizationHeader: 'Bearer valid.active.jwt',
            verifyIdToken: async (token, checkRevoked) => {
                receivedToken = token;
                receivedCheckRevoked = checkRevoked;
                return { uid: 'customer-uid-123' };
            },
        });

        assert.equal(receivedToken, 'valid.active.jwt');
        assert.equal(receivedCheckRevoked, true);
        assert.equal(result.ok, true);
        assert.equal(result.uid, 'customer-uid-123');
        assert.equal(result.decodedToken.uid, 'customer-uid-123');
    });

    it('rejects missing, empty, whitespace-only, and malformed headers without calling verifier', async () => {
        let calls = 0;
        const verifyIdToken = async () => {
            calls += 1;
            return { uid: 'never' };
        };

        const invalidHeaders = [
            null,
            '',
            '   ',
            'Basic dXNlcjpwYXNz',
            'Bearer',
            'Bearer ',
            'Bearer    ',
            'Bearer token with spaces',
            'bearer lowercase.token',
        ];

        for (const header of invalidHeaders) {
            assert.equal(extractStrictBearerToken(header), null);
            const result = await verifyBearerIdToken({
                authorizationHeader: header,
                verifyIdToken,
            });
            assert.deepEqual(result, {
                ok: false,
                status: 401,
                error: 'Authentication required.',
            });
        }

        assert.equal(calls, 0);
    });

    it('rejects invalid and revoked tokens with generic 401 messages and no raw error leakage', async () => {
        const invalid = await verifyBearerIdToken({
            authorizationHeader: 'Bearer bad.jwt.value',
            verifyIdToken: async () => {
                throw new Error('Firebase ID token has incorrect audience: SENSITIVE');
            },
        });
        assert.deepEqual(invalid, {
            ok: false,
            status: 401,
            error: 'Invalid authentication token.',
        });

        const revoked = await verifyBearerIdToken({
            authorizationHeader: 'Bearer revoked.jwt.value',
            verifyIdToken: async (_token, checkRevoked) => {
                assert.equal(checkRevoked, true);
                throw new Error('auth/id-token-revoked');
            },
        });
        assert.deepEqual(revoked, {
            ok: false,
            status: 401,
            error: 'Invalid authentication token.',
        });
    });

    it('all three customer-facing protected API routes use requireAuthenticatedUser', () => {
        const routes = [
            'app/api/orders/create/route.ts',
            'app/api/razorpay/create-order/route.ts',
            'app/api/razorpay/verify-payment/route.ts',
        ];

        for (const relPath of routes) {
            const src = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
            assert.equal(
                src.includes('requireAuthenticatedUser'),
                true,
                `${relPath} must use requireAuthenticatedUser`
            );
            assert.equal(
                src.includes('adminAuth.verifyIdToken'),
                false,
                `${relPath} must not call adminAuth.verifyIdToken directly`
            );
            assert.equal(
                src.includes('authorization.substring(7)'),
                false,
                `${relPath} must not use raw substring(7) extraction`
            );
        }
    });
});
