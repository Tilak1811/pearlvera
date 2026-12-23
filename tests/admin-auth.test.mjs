import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
    extractBearerToken,
    hasAdminClaim,
    verifyAdminBearerToken,
} from '../lib/admin.ts';

describe('Admin custom-claim authorization (lib/admin.ts)', () => {
    it('strictly requires boolean admin === true claim', () => {
        assert.equal(hasAdminClaim({ admin: true }), true);
        assert.equal(hasAdminClaim({ admin: false }), false);
        assert.equal(hasAdminClaim({ admin: 'true' }), false);
        assert.equal(hasAdminClaim({ admin: 1 }), false);
        assert.equal(hasAdminClaim({}), false);
        assert.equal(hasAdminClaim(null), false);
        assert.equal(hasAdminClaim(undefined), false);
    });

    it('extracts Bearer tokens safely', () => {
        assert.equal(extractBearerToken('Bearer abc.def.ghi'), 'abc.def.ghi');
        assert.equal(extractBearerToken('Bearer   trimmed   '), 'trimmed');
        assert.equal(extractBearerToken(null), null);
        assert.equal(extractBearerToken(''), null);
        assert.equal(extractBearerToken('Basic abc'), null);
        assert.equal(extractBearerToken('Bearer   '), null);
    });

    it('authorizes any UID with { admin: true } including a different UID from original ADMIN_UID', async () => {
        let checkedRevoked = false;
        const result = await verifyAdminBearerToken({
            authorizationHeader: 'Bearer valid-admin-token',
            verifyIdToken: async (token, checkRevoked) => {
                assert.equal(token, 'valid-admin-token');
                checkedRevoked = checkRevoked;
                return { uid: 'secondary-admin-uid', admin: true };
            },
        });

        assert.equal(checkedRevoked, true);
        assert.equal(result.ok, true);
        assert.equal(result.decodedToken.uid, 'secondary-admin-uid');
    });

    it('rejects authenticated non-admin users with HTTP 403', async () => {
        const result = await verifyAdminBearerToken({
            authorizationHeader: 'Bearer customer-token',
            forbiddenError: 'Only the Pearlvera admin can process refunds.',
            verifyIdToken: async () => ({ uid: 'customer-uid' }),
        });

        assert.deepEqual(result, {
            ok: false,
            status: 403,
            error: 'Only the Pearlvera admin can process refunds.',
        });
    });

    it('rejects missing, malformed, and empty Bearer headers with HTTP 401 without calling verifier', async () => {
        let calls = 0;
        const verifyIdToken = async () => {
            calls += 1;
            return { uid: 'never', admin: true };
        };

        for (const header of [null, '', 'Basic abc', 'Bearer   ']) {
            const result = await verifyAdminBearerToken({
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

    it('rejects invalid and revoked tokens with HTTP 401 and generic error message', async () => {
        const invalid = await verifyAdminBearerToken({
            authorizationHeader: 'Bearer malformed.token',
            verifyIdToken: async () => {
                throw new Error('Decoding Firebase ID token failed: SENSITIVE');
            },
        });
        assert.deepEqual(invalid, {
            ok: false,
            status: 401,
            error: 'Invalid authentication token.',
        });

        const revoked = await verifyAdminBearerToken({
            authorizationHeader: 'Bearer revoked.token',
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

    it('AdminGuard, admin layout, and all 4 Admin API routes enforce custom-claim authorization', () => {
        const guardSrc = fs.readFileSync(
            path.resolve(process.cwd(), 'components/admin/AdminGuard.tsx'),
            'utf8'
        );
        const layoutSrc = fs.readFileSync(
            path.resolve(process.cwd(), 'app/admin/layout.tsx'),
            'utf8'
        );

        assert.equal(guardSrc.includes('getIdTokenResult'), true);
        assert.equal(guardSrc.includes('hasAdminClaim'), true);
        assert.equal(guardSrc.includes('NEXT_PUBLIC_ADMIN_EMAIL'), false);
        assert.equal(guardSrc.includes('isAdminEmail'), false);
        assert.equal(layoutSrc.includes('<AdminGuard>'), true);

        const adminRoutes = [
            'app/api/orders/cancel/route.ts',
            'app/api/orders/status/route.ts',
            'app/api/razorpay/refund/route.ts',
            'app/api/razorpay/refund/status/route.ts',
        ];
        for (const relPath of adminRoutes) {
            const src = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
            assert.equal(src.includes('requireAdminRequest'), true, `${relPath} must use requireAdminRequest`);
            assert.equal(src.includes('process.env.ADMIN_UID'), false, `${relPath} must not authorize by ADMIN_UID`);
        }
    });
});
