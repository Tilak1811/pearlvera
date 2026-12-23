import { after, before, beforeEach, describe, test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {
    assertFails,
    assertSucceeds,
    initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
} from 'firebase/firestore';

const PROJECT_ID = 'pearlvera-rules-test';
const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');

let testEnv;

before(async () => {
    const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
    const [host, portStr] = emulatorHost.split(':');
    const port = Number(portStr) || 8080;

    testEnv = await initializeTestEnvironment({
        projectId: PROJECT_ID,
        firestore: {
            rules: fs.readFileSync(RULES_PATH, 'utf8'),
            host,
            port,
        },
    });
});

beforeEach(async () => {
    await testEnv.clearFirestore();

    await testEnv.withSecurityRulesDisabled(async (ctx) => {
        const db = ctx.firestore();

        // Products: visible, legacy (no visible field), and hidden
        await setDoc(doc(db, 'products', 'pearl-bloom'), {
            slug: 'pearl-bloom',
            name: 'Pearl Bloom',
            price: 3499,
            stock: 5,
            visible: true,
        });
        await setDoc(doc(db, 'products', 'legacy-pearl'), {
            slug: 'legacy-pearl',
            name: 'Legacy Pearl',
            price: 2999,
            stock: 3,
        });
        await setDoc(doc(db, 'products', 'hidden-draft'), {
            slug: 'hidden-draft',
            name: 'Hidden Draft Purse',
            price: 4999,
            stock: 2,
            visible: false,
        });

        // User profiles: Customer A, Customer B, and a legacy profile without createdAt
        await setDoc(doc(db, 'users', 'custA'), {
            uid: 'custA',
            name: 'Customer A',
            email: 'a@example.com',
            phone: '9876543210',
            address: '10 Pearl Street',
            city: 'Mumbai',
            state: 'Maharashtra',
            pinCode: '400001',
            addresses: [],
            createdAt: new Date('2026-01-01T00:00:00Z'),
            updatedAt: new Date('2026-01-01T00:00:00Z'),
        });
        await setDoc(doc(db, 'users', 'custB'), {
            uid: 'custB',
            name: 'Customer B',
            email: 'b@example.com',
            phone: '9876500000',
            address: '20 Ivory Lane',
            city: 'Delhi',
            state: 'Delhi',
            pinCode: '110001',
            addresses: [],
            createdAt: new Date('2026-01-01T00:00:00Z'),
            updatedAt: new Date('2026-01-01T00:00:00Z'),
        });
        await setDoc(doc(db, 'users', 'custLegacy'), {
            name: 'Legacy User',
            email: 'legacy@example.com',
        });

        // Orders: Processing, Already Cancelled Requested, Shipped, and Customer B's order
        await setDoc(doc(db, 'orders', 'orderA_processing'), {
            userId: 'custA',
            status: 'Processing',
            paymentStatus: 'paid',
            paymentId: 'pay_test_1',
            total: 3499,
            cancellationRequested: false,
        });
        await setDoc(doc(db, 'orders', 'orderA_cancel_sent'), {
            userId: 'custA',
            status: 'Processing',
            paymentStatus: 'paid',
            paymentId: 'pay_test_2',
            total: 3499,
            cancellationRequested: true,
        });
        await setDoc(doc(db, 'orders', 'orderA_shipped'), {
            userId: 'custA',
            status: 'Shipped',
            paymentStatus: 'paid',
            paymentId: 'pay_test_3',
            total: 3499,
            cancellationRequested: false,
        });
        await setDoc(doc(db, 'orders', 'orderB'), {
            userId: 'custB',
            status: 'Processing',
            paymentStatus: 'paid',
            paymentId: 'pay_test_4',
            total: 2999,
            cancellationRequested: false,
        });

        // Server-only collections
        await setDoc(doc(db, 'inquiries', 'inq_1'), {
            email: 'guest@example.com',
            message: 'Secret inquiry',
        });
        await setDoc(doc(db, 'contactRateLimits', 'hmac_1'), {
            count: 1,
            windowStartMs: 1000,
        });
        await setDoc(doc(db, 'webhookEvents', 'evt_1'), { status: 'processed' });
        await setDoc(doc(db, 'paymentClaims', 'pay_1'), { orderId: 'orderA_processing' });
        await setDoc(doc(db, 'checkoutIntents', 'intent_1'), { total: 3499 });
        await setDoc(doc(db, 'reconciliationCases', 'rec_1'), { reason: 'none' });
    });
});

after(async () => {
    if (testEnv) {
        await testEnv.cleanup();
    }
});

describe('Pearlvera Firestore Security Rules (Emulator Suite)', () => {
    test('1. Unauthenticated access: visible/legacy products readable; hidden products & private collections denied', async () => {
        const unauthDb = testEnv.unauthenticatedContext().firestore();

        await assertSucceeds(getDoc(doc(unauthDb, 'products', 'pearl-bloom')));
        await assertSucceeds(getDoc(doc(unauthDb, 'products', 'legacy-pearl')));
        await assertFails(getDoc(doc(unauthDb, 'products', 'hidden-draft')));
        await assertFails(getDocs(collection(unauthDb, 'products')));
        await assertSucceeds(
            getDocs(query(collection(unauthDb, 'products'), where('visible', '==', true)))
        );

        await assertFails(getDoc(doc(unauthDb, 'users', 'custA')));
        await assertFails(getDoc(doc(unauthDb, 'orders', 'orderA_processing')));
        await assertFails(setDoc(doc(unauthDb, 'users', 'anon'), { uid: 'anon' }));
        await assertFails(getDoc(doc(unauthDb, 'inquiries', 'inq_1')));
    });

    test('2 & 3. Cross-user profile protection: Customer A cannot read or modify Customer B profile', async () => {
        const dbA = testEnv.authenticatedContext('custA').firestore();

        await assertFails(getDoc(doc(dbA, 'users', 'custB')));
        await assertFails(
            setDoc(doc(dbA, 'users', 'custB'), { name: 'Hacked' }, { merge: true })
        );
        await assertFails(updateDoc(doc(dbA, 'users', 'custB'), { name: 'Hacked' }));
    });

    test('4 & 5. Profile hardening: owner cannot delete profile or modify uid, createdAt, or privileged fields; legitimate profile sync works', async () => {
        const dbA = testEnv.authenticatedContext('custA').firestore();
        const dbNew = testEnv.authenticatedContext('custNew').firestore();
        const dbLegacy = testEnv.authenticatedContext('custLegacy').firestore();

        // Owner delete denied
        await assertFails(deleteDoc(doc(dbA, 'users', 'custA')));

        // Modifying uid, createdAt, or injecting role/admin/isAdmin denied
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                uid: 'custB',
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            setDoc(
                doc(dbA, 'users', 'custA'),
                { role: 'admin', updatedAt: serverTimestamp() },
                { merge: true }
            )
        );
        await assertFails(
            setDoc(
                doc(dbA, 'users', 'custA'),
                { isAdmin: true, updatedAt: serverTimestamp() },
                { merge: true }
            )
        );

        // Legitimate new user profile creation succeeds
        await assertSucceeds(
            setDoc(
                doc(dbNew, 'users', 'custNew'),
                {
                    uid: 'custNew',
                    name: 'New Customer',
                    email: 'new@example.com',
                    phone: '',
                    address: '',
                    city: '',
                    state: '',
                    pinCode: '',
                    addresses: [],
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                },
                { merge: true }
            )
        );

        // Legitimate owner profile update & address merge succeeds
        await assertSucceeds(
            setDoc(
                doc(dbA, 'users', 'custA'),
                {
                    uid: 'custA',
                    name: 'Customer A Updated',
                    addresses: [{ id: 'addr_1', label: 'Home' }],
                    updatedAt: serverTimestamp(),
                },
                { merge: true }
            )
        );

        // Legacy profile missing createdAt/uid backfills cleanly
        await assertSucceeds(
            setDoc(
                doc(dbLegacy, 'users', 'custLegacy'),
                {
                    uid: 'custLegacy',
                    name: 'Legacy User',
                    email: 'legacy@example.com',
                    phone: '',
                    address: '',
                    city: '',
                    state: '',
                    pinCode: '',
                    addresses: [],
                    updatedAt: serverTimestamp(),
                },
                { merge: true }
            )
        );
    });

    test('6. Order ownership: customer can read own orders but cannot read another customer order', async () => {
        const dbA = testEnv.authenticatedContext('custA').firestore();

        await assertSucceeds(getDoc(doc(dbA, 'orders', 'orderA_processing')));
        await assertSucceeds(
            getDocs(query(collection(dbA, 'orders'), where('userId', '==', 'custA')))
        );
        await assertFails(getDoc(doc(dbA, 'orders', 'orderB')));
        await assertFails(getDocs(collection(dbA, 'orders')));
    });

    test('7 & 8. Payment & refund tampering: customer cannot create/delete orders or modify paymentStatus, total, or refund fields', async () => {
        const dbA = testEnv.authenticatedContext('custA').firestore();

        await assertFails(
            setDoc(doc(dbA, 'orders', 'orderA_forged'), {
                userId: 'custA',
                status: 'Processing',
                paymentStatus: 'paid',
                total: 1,
            })
        );
        await assertFails(deleteDoc(doc(dbA, 'orders', 'orderA_processing')));
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_processing'), {
                paymentStatus: 'refunded',
                total: 1,
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_processing'), {
                refundStatus: 'processed',
                refundId: 'rfnd_fake',
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_processing'), {
                status: 'Delivered',
            })
        );
    });

    test('9 & 10. Order cancellation validation: single Processing cancellation with serverTimestamp allowed; duplicates, shipped orders & forged timestamps denied', async () => {
        const dbA = testEnv.authenticatedContext('custA').firestore();

        // Valid cancellation request
        await assertSucceeds(
            updateDoc(doc(dbA, 'orders', 'orderA_processing'), {
                cancellationRequested: true,
                cancellationRequestedAt: serverTimestamp(),
            })
        );

        // Duplicate cancellation request rejected
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_cancel_sent'), {
                cancellationRequested: true,
                cancellationRequestedAt: serverTimestamp(),
            })
        );

        // Re-submitting after successful cancellation rejected
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_processing'), {
                cancellationRequested: true,
                cancellationRequestedAt: serverTimestamp(),
            })
        );

        // Forged client timestamp rejected (seed fresh processing order by reading another not needed—test on shipped / new check)
        await testEnv.withSecurityRulesDisabled(async (ctx) => {
            await setDoc(doc(ctx.firestore(), 'orders', 'orderA_fresh'), {
                userId: 'custA',
                status: 'Processing',
                cancellationRequested: false,
            });
        });
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_fresh'), {
                cancellationRequested: true,
                cancellationRequestedAt: new Date('2026-01-01T00:00:00Z'),
            })
        );

        // Shipped order cannot be cancelled
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_shipped'), {
                cancellationRequested: true,
                cancellationRequestedAt: serverTimestamp(),
            })
        );
    });

    test('11 & 12. Product integrity: non-admin/unauthenticated users cannot modify inventory or prices', async () => {
        const unauthDb = testEnv.unauthenticatedContext().firestore();
        const dbA = testEnv.authenticatedContext('custA').firestore();

        await assertFails(updateDoc(doc(unauthDb, 'products', 'pearl-bloom'), { price: 1 }));
        await assertFails(updateDoc(doc(dbA, 'products', 'pearl-bloom'), { price: 1 }));
        await assertFails(updateDoc(doc(dbA, 'products', 'pearl-bloom'), { stock: 999 }));
        await assertFails(
            setDoc(doc(dbA, 'products', 'new-fake'), { name: 'Fake', price: 1 })
        );
        await assertFails(deleteDoc(doc(dbA, 'products', 'pearl-bloom')));
    });

    test('13 & 14. Admin custom claims vs non-admin access: { admin: true } claim grants admin product/user/order reads; orders mutations remain server-only', async () => {
        const adminDb = testEnv
            .authenticatedContext('staging_admin_uid', { admin: true })
            .firestore();
        const fakeAdminDb = testEnv
            .authenticatedContext('non_admin_uid', { admin: false })
            .firestore();

        // Valid custom claim admin reads hidden products, all users, and all orders
        await assertSucceeds(getDocs(collection(adminDb, 'products')));
        await assertSucceeds(getDoc(doc(adminDb, 'products', 'hidden-draft')));
        await assertSucceeds(
            setDoc(doc(adminDb, 'products', 'new-admin-product'), {
                slug: 'new-admin-product',
                name: 'Admin Product',
                price: 5999,
                stock: 4,
                visible: true,
            })
        );
        await assertSucceeds(
            updateDoc(doc(adminDb, 'products', 'hidden-draft'), { visible: true })
        );
        await assertSucceeds(getDocs(collection(adminDb, 'users')));
        await assertSucceeds(getDocs(collection(adminDb, 'orders')));

        // Even admin client SDK cannot mutate orders directly (must use protected API routes)
        await assertFails(
            updateDoc(doc(adminDb, 'orders', 'orderA_processing'), { status: 'Shipped' })
        );
        await assertFails(deleteDoc(doc(adminDb, 'orders', 'orderA_processing')));

        // Non-admin user is denied admin collection scans
        await assertFails(getDocs(collection(fakeAdminDb, 'users')));
        await assertFails(getDocs(collection(fakeAdminDb, 'orders')));
        await assertFails(
            updateDoc(doc(fakeAdminDb, 'products', 'pearl-bloom'), { price: 1 })
        );
    });

    test('15, 16, 17 & 18. Hidden product visibility & server-only collections (inquiries, contactRateLimits, webhookEvents, paymentClaims, checkoutIntents, reconciliationCases)', async () => {
        const unauthDb = testEnv.unauthenticatedContext().firestore();
        const dbA = testEnv.authenticatedContext('custA').firestore();
        const adminDb = testEnv
            .authenticatedContext('staging_admin_uid', { admin: true })
            .firestore();

        // 17. Hidden product visibility
        await assertFails(getDoc(doc(unauthDb, 'products', 'hidden-draft')));
        await assertFails(getDoc(doc(dbA, 'products', 'hidden-draft')));
        await assertSucceeds(getDoc(doc(adminDb, 'products', 'hidden-draft')));

        // 15, 16, 18. Server-only collections completely denied for all client contexts
        const serverOnlyPaths = [
            ['inquiries', 'inq_1'],
            ['contactRateLimits', 'hmac_1'],
            ['webhookEvents', 'evt_1'],
            ['paymentClaims', 'pay_1'],
            ['checkoutIntents', 'intent_1'],
            ['reconciliationCases', 'rec_1'],
        ];

        for (const [col, id] of serverOnlyPaths) {
            for (const clientDb of [unauthDb, dbA, adminDb]) {
                await assertFails(getDoc(doc(clientDb, col, id)));
                await assertFails(getDocs(collection(clientDb, col)));
                await assertFails(setDoc(doc(clientDb, col, 'forged'), { test: true }));
                await assertFails(updateDoc(doc(clientDb, col, id), { tampered: true }));
                await assertFails(deleteDoc(doc(clientDb, col, id)));
            }
        }
    });

    test('19. Extended profile bounds, protected fields, and legacy omit-uid address update', async () => {
        const dbA = testEnv.authenticatedContext('custA').firestore();
        const dbNew = testEnv.authenticatedContext('custOversize').firestore();
        const dbLegacy = testEnv.authenticatedContext('custLegacy').firestore();
        const adminDb = testEnv
            .authenticatedContext('staging_admin_uid', { admin: true })
            .firestore();

        // Oversized string bounds rejected on update
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                name: 'A'.repeat(201),
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                email: `${'e'.repeat(315)}@x.com`,
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                phone: '9'.repeat(41),
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                address: 'S'.repeat(501),
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                city: 'C'.repeat(121),
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                state: 'T'.repeat(121),
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                pinCode: '4'.repeat(21),
                updatedAt: serverTimestamp(),
            })
        );

        // Wrong field type and oversized addresses array rejected
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                pinCode: 400001,
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                addresses: Array.from({ length: 21 }, (_, idx) => ({ id: `a_${idx}` })),
                updatedAt: serverTimestamp(),
            })
        );

        // Additional protected fields & forged timestamps rejected
        await assertFails(
            setDoc(
                doc(dbA, 'users', 'custA'),
                { admin: true, updatedAt: serverTimestamp() },
                { merge: true }
            )
        );
        await assertFails(
            setDoc(
                doc(dbA, 'users', 'custA'),
                { permissions: ['all'], updatedAt: serverTimestamp() },
                { merge: true }
            )
        );
        await assertFails(
            updateDoc(doc(dbA, 'users', 'custA'), {
                name: 'Tampered Time',
                updatedAt: new Date('2026-01-01T00:00:00Z'),
            })
        );
        await assertFails(
            setDoc(doc(dbNew, 'users', 'custOversize'), {
                uid: 'custOversize',
                name: 'X'.repeat(201),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(
            setDoc(doc(dbNew, 'users', 'custOversize'), {
                uid: 'custOversize',
                name: 'Bad CreatedAt',
                createdAt: new Date('2026-01-01T00:00:00Z'),
                updatedAt: serverTimestamp(),
            })
        );

        // Admin cannot modify or delete another user's profile directly
        await assertFails(
            updateDoc(doc(adminDb, 'users', 'custA'), {
                name: 'Admin Overwrite',
                updatedAt: serverTimestamp(),
            })
        );
        await assertFails(deleteDoc(doc(adminDb, 'users', 'custA')));

        // Legacy profile without uid/createdAt supports updateUserAddress-style merge omitting uid
        await assertSucceeds(
            setDoc(
                doc(dbLegacy, 'users', 'custLegacy'),
                {
                    addresses: [{ id: 'addr_legacy', label: 'Home' }],
                    updatedAt: serverTimestamp(),
                },
                { merge: true }
            )
        );
    });

    test('20. Cross-customer cancellation & partial/invalid cancellation updates rejected', async () => {
        const dbA = testEnv.authenticatedContext('custA').firestore();
        const dbB = testEnv.authenticatedContext('custB').firestore();

        // Customer B cannot cancel Customer A's Processing order
        await assertFails(
            updateDoc(doc(dbB, 'orders', 'orderA_processing'), {
                cancellationRequested: true,
                cancellationRequestedAt: serverTimestamp(),
            })
        );

        // Partial cancellation payload (missing cancellationRequestedAt) rejected
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_processing'), {
                cancellationRequested: true,
            })
        );

        // Setting cancellationRequested to false rejected
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_processing'), {
                cancellationRequested: false,
                cancellationRequestedAt: serverTimestamp(),
            })
        );

        // Repeated cancellation attempts remain blocked after initial request
        await assertSucceeds(
            updateDoc(doc(dbA, 'orders', 'orderA_processing'), {
                cancellationRequested: true,
                cancellationRequestedAt: serverTimestamp(),
            })
        );
        await assertFails(
            updateDoc(doc(dbA, 'orders', 'orderA_processing'), {
                cancellationRequested: true,
                cancellationRequestedAt: serverTimestamp(),
            })
        );
    });

    test('21. Authenticated non-admin cannot perform unfiltered product list; filtered visible query succeeds', async () => {
        const dbA = testEnv.authenticatedContext('custA').firestore();

        await assertFails(getDocs(collection(dbA, 'products')));
        await assertSucceeds(
            getDocs(query(collection(dbA, 'products'), where('visible', '==', true)))
        );
        await assertFails(getDoc(doc(dbA, 'products', 'nonexistent-product')));
    });

    test('22. Former hardcoded UID without admin claim is denied; custom claim works for any UID', async () => {
        const formerFallbackUid = 'Gv0dgh6nH9gsyiDdZDTuXilUzPm2';
        const dbFormerNoClaim = testEnv.authenticatedContext(formerFallbackUid).firestore();
        const dbFormerWithClaim = testEnv
            .authenticatedContext(formerFallbackUid, { admin: true })
            .firestore();
        const dbAltAdmin = testEnv
            .authenticatedContext('different_admin_uid', { admin: true })
            .firestore();

        // Without { admin: true }, former UID has zero admin privileges
        await assertFails(getDoc(doc(dbFormerNoClaim, 'products', 'hidden-draft')));
        await assertFails(getDocs(collection(dbFormerNoClaim, 'products')));
        await assertFails(
            setDoc(doc(dbFormerNoClaim, 'products', 'unauthorized-prod'), {
                name: 'Unauthorized',
                price: 1,
                stock: 1,
                visible: true,
            })
        );
        await assertFails(
            updateDoc(doc(dbFormerNoClaim, 'products', 'pearl-bloom'), { price: 1 })
        );
        await assertFails(deleteDoc(doc(dbFormerNoClaim, 'products', 'pearl-bloom')));
        await assertFails(getDoc(doc(dbFormerNoClaim, 'users', 'custA')));
        await assertFails(getDoc(doc(dbFormerNoClaim, 'orders', 'orderA_processing')));

        // With { admin: true }, both original UID and any alternate admin UID are allowed
        await assertSucceeds(getDoc(doc(dbFormerWithClaim, 'products', 'hidden-draft')));
        await assertSucceeds(getDoc(doc(dbAltAdmin, 'products', 'hidden-draft')));
        await assertSucceeds(getDocs(collection(dbAltAdmin, 'products')));
        await assertSucceeds(getDoc(doc(dbAltAdmin, 'users', 'custA')));
        await assertSucceeds(getDoc(doc(dbAltAdmin, 'orders', 'orderA_processing')));
    });
});
