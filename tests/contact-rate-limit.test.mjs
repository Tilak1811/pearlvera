import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
    CONTACT_RATE_LIMIT_COLLECTION,
    CONTACT_RATE_LIMIT_MAX_REQUESTS,
    CONTACT_RATE_LIMIT_WINDOW_MS,
    consumeContactRateLimit,
    deriveRateLimitDocId,
    extractClientIp,
} from '../lib/contactRateLimit.ts';

function createTransactionalMockDb() {
    const store = new Map();
    let lockChain = Promise.resolve();

    const db = {
        collection(name) {
            assert.equal(name, CONTACT_RATE_LIMIT_COLLECTION);
            return {
                doc(id) {
                    return { collectionName: name, id };
                },
            };
        },
        runTransaction(updateFunction) {
            // Serialize transactions to model atomic Firestore transaction isolation
            const run = lockChain.then(async () => {
                const pendingWrites = new Map();
                const tx = {
                    async get(ref) {
                        const data = store.get(ref.id);
                        return {
                            exists: data !== undefined,
                            data: () => (data ? { ...data } : undefined),
                        };
                    },
                    set(ref, data) {
                        pendingWrites.set(ref.id, { ...data });
                    },
                };

                const result = await updateFunction(tx);
                for (const [id, data] of pendingWrites.entries()) {
                    store.set(id, data);
                }
                return result;
            });

            lockChain = run.catch(() => {});
            return run;
        },
    };

    return { db, store };
}

const TEST_SECRET = 'test-contact-rate-limit-secret-value';

describe('Contact Form Rate Limiter (lib/contactRateLimit.ts)', () => {
    it('allows requests below the limit (1st through 4th) and tracks remaining quota', async () => {
        const { db, store } = createTransactionalMockDb();
        const baseTime = 1_700_000_000_000;

        for (let i = 1; i <= 4; i++) {
            const res = await consumeContactRateLimit({
                db,
                clientIp: '203.0.113.10',
                secret: TEST_SECRET,
                nowMs: baseTime + i * 1000,
            });

            assert.equal(res.allowed, true);
            assert.equal(res.limit, CONTACT_RATE_LIMIT_MAX_REQUESTS);
            assert.equal(res.remaining, 5 - i);
            assert.equal(res.retryAfterSeconds, 0);
        }

        assert.equal(store.size, 1);
    });

    it('allows the 5th submission with remaining = 0', async () => {
        const { db } = createTransactionalMockDb();
        const baseTime = 1_700_000_000_000;

        for (let i = 1; i <= 4; i++) {
            await consumeContactRateLimit({
                db,
                clientIp: '203.0.113.20',
                secret: TEST_SECRET,
                nowMs: baseTime + i * 1000,
            });
        }

        const fifth = await consumeContactRateLimit({
            db,
            clientIp: '203.0.113.20',
            secret: TEST_SECRET,
            nowMs: baseTime + 5000,
        });

        assert.equal(fifth.allowed, true);
        assert.equal(fifth.remaining, 0);
        assert.equal(fifth.retryAfterSeconds, 0);
    });

    it('blocks the 6th submission within 15 minutes with retryAfterSeconds > 0', async () => {
        const { db, store } = createTransactionalMockDb();
        const baseTime = 1_700_000_000_000;
        const ip = '203.0.113.30';

        for (let i = 1; i <= 5; i++) {
            const res = await consumeContactRateLimit({
                db,
                clientIp: ip,
                secret: TEST_SECRET,
                nowMs: baseTime,
            });
            assert.equal(res.allowed, true);
        }

        const sixth = await consumeContactRateLimit({
            db,
            clientIp: ip,
            secret: TEST_SECRET,
            nowMs: baseTime + 60_000, // 1 minute later
        });

        assert.equal(sixth.allowed, false);
        assert.equal(sixth.remaining, 0);
        assert.equal(sixth.retryAfterSeconds, 14 * 60);

        const docId = deriveRateLimitDocId(ip, TEST_SECRET);
        assert.equal(store.get(docId).count, 5);
    });

    it('resets the window after 15 minutes and allows new submissions', async () => {
        const { db } = createTransactionalMockDb();
        const baseTime = 1_700_000_000_000;
        const ip = '203.0.113.40';

        for (let i = 1; i <= 5; i++) {
            await consumeContactRateLimit({
                db,
                clientIp: ip,
                secret: TEST_SECRET,
                nowMs: baseTime,
            });
        }

        const blocked = await consumeContactRateLimit({
            db,
            clientIp: ip,
            secret: TEST_SECRET,
            nowMs: baseTime + CONTACT_RATE_LIMIT_WINDOW_MS - 1000,
        });
        assert.equal(blocked.allowed, false);

        const afterReset = await consumeContactRateLimit({
            db,
            clientIp: ip,
            secret: TEST_SECRET,
            nowMs: baseTime + CONTACT_RATE_LIMIT_WINDOW_MS,
        });
        assert.equal(afterReset.allowed, true);
        assert.equal(afterReset.remaining, 4);
    });

    it('enforces limit under concurrent requests without race-condition bypass', async () => {
        const { db } = createTransactionalMockDb();
        const baseTime = 1_700_000_000_000;
        const ip = '203.0.113.50';

        const results = await Promise.all(
            Array.from({ length: 10 }, () =>
                consumeContactRateLimit({
                    db,
                    clientIp: ip,
                    secret: TEST_SECRET,
                    nowMs: baseTime,
                })
            )
        );

        const allowedCount = results.filter((r) => r.allowed).length;
        const blockedCount = results.filter((r) => !r.allowed).length;

        assert.equal(allowedCount, 5);
        assert.equal(blockedCount, 5);
    });

    it('hashes client IPs with HMAC and never stores raw IP addresses in Firestore', async () => {
        const { db, store } = createTransactionalMockDb();
        const rawIp = '198.51.100.77';

        await consumeContactRateLimit({
            db,
            clientIp: rawIp,
            secret: TEST_SECRET,
            nowMs: 1_700_000_000_000,
        });

        const docId = deriveRateLimitDocId(rawIp, TEST_SECRET);
        assert.equal(docId.length, 64);
        assert.equal(docId.includes(rawIp), false);

        const stored = store.get(docId);
        assert.ok(stored);
        assert.equal(JSON.stringify(stored).includes(rawIp), false);
    });

    it('prefers Netlify x-nf-client-connection-ip over spoofed x-forwarded-for', () => {
        const headers = new Headers({
            'x-nf-client-connection-ip': '198.51.100.99',
            'x-forwarded-for': '10.0.0.1, 10.0.0.2',
        });

        assert.equal(extractClientIp(headers), '198.51.100.99');

        const localHeaders = new Headers({
            'x-forwarded-for': '203.0.113.5, 10.0.0.1',
        });
        assert.equal(extractClientIp(localHeaders), '203.0.113.5');
    });

    it('fails closed when secret is missing or Firestore transaction throws', async () => {
        const { db } = createTransactionalMockDb();

        await assert.rejects(
            () =>
                consumeContactRateLimit({
                    db,
                    clientIp: '203.0.113.60',
                    secret: '',
                }),
            /CONTACT_RATE_LIMIT_SECRET/
        );

        const failingDb = {
            collection: () => ({ doc: () => ({}) }),
            runTransaction: async () => {
                throw new Error('Firestore unavailable');
            },
        };

        await assert.rejects(
            () =>
                consumeContactRateLimit({
                    db: failingDb,
                    clientIp: '203.0.113.60',
                    secret: TEST_SECRET,
                }),
            /Firestore unavailable/
        );
    });
});
