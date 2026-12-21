import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

// DIRECT PRODUCTION IMPORTS:
// These tests exercise the real production functions used by CheckoutForm, CheckoutPage,
// lib/userProfile.ts, and app/api/orders/create/route.ts.
import {
    executeProfileSync,
    evaluateProfileBackfill,
    calculateNonDestructivePrefill,
    validateCheckoutSubmission,
    validateOrderCustomer,
    validateOrderShippingAddress,
    checkDuplicatePaymentOrder,
    validatePaymentClaim,
    buildPaymentClaimPayload,
} from '../lib/checkoutValidation.ts';

describe('Production Profile Synchronization & Backfilling (lib/userProfile.ts)', () => {
    test('1. Creating a profile for a new Firebase user via executeProfileSync', async () => {
        const authUser = {
            uid: 'user_new_101',
            email: 'newbie@pearlvera.com',
            displayName: 'Aarav Patel',
        };

        let setDocPayload = null;
        let setDocOptions = null;

        // Mock Firestore getDoc returning non-existent document
        const mockGetDoc = async () => ({
            exists: () => false,
            data: () => null,
        });

        // Mock Firestore setDoc
        const mockSetDoc = async (_ref, data, options) => {
            setDocPayload = data;
            setDocOptions = options;
        };

        const result = await executeProfileSync(
            authUser,
            mockGetDoc,
            mockSetDoc,
            'MOCK_SERVER_TIMESTAMP'
        );

        // Verification of profile creation behavior
        assert.equal(result.wasCreated, true, 'Profile must be flagged as newly created');
        assert.equal(result.wasBackfilled, false);
        assert.equal(result.profile.uid, 'user_new_101');
        assert.equal(result.profile.name, 'Aarav Patel');
        assert.equal(result.profile.email, 'newbie@pearlvera.com');
        assert.equal(result.profile.phone, '');
        assert.deepEqual(result.profile.addresses, []);

        // Verification of Firestore write options
        assert.deepEqual(setDocOptions, { merge: true }, 'Must use merge: true to avoid race condition clobbers');
        assert.equal(setDocPayload.createdAt, 'MOCK_SERVER_TIMESTAMP');
        assert.equal(setDocPayload.updatedAt, 'MOCK_SERVER_TIMESTAMP');
    });

    test('2. Backfilling missing fields without overwriting existing customer data', async () => {
        const authUser = {
            uid: 'user_existing_202',
            email: 'existing@pearlvera.com',
            displayName: 'Changed Name in Auth',
        };

        // Existing document created by legacy address save (missing root phone, city, etc.)
        const existingData = {
            uid: 'user_existing_202',
            name: 'Original Customer Name',
            email: 'existing@pearlvera.com',
            phone: '+91 98765 00000',
            addresses: [
                {
                    id: 'addr_1',
                    label: 'Home',
                    fullName: 'Original Customer Name',
                    phone: '+91 98765 00000',
                    street: '10 Marine Drive',
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    pinCode: '400020',
                },
            ],
            createdAt: '2026-01-15T10:00:00Z',
            // Missing: address, city, state, pinCode at root
        };

        let updatedPayload = null;
        const mockGetDoc = async () => ({
            exists: () => true,
            data: () => existingData,
        });

        const mockSetDoc = async (_ref, data) => {
            updatedPayload = data;
        };

        const result = await executeProfileSync(
            authUser,
            mockGetDoc,
            mockSetDoc,
            'MOCK_BACKFILL_TIMESTAMP'
        );

        assert.equal(result.wasCreated, false);
        assert.equal(result.wasBackfilled, true, 'Should detect that root address fields need backfill');

        // Existing customer data MUST NOT be overwritten
        assert.equal(result.profile.name, 'Original Customer Name');
        assert.equal(result.profile.phone, '+91 98765 00000');
        assert.equal(result.profile.addresses.length, 1);
        assert.equal(result.profile.createdAt, '2026-01-15T10:00:00Z');

        // Missing fields must be safely defaulted
        assert.equal(result.profile.city, '');
        assert.equal(result.profile.state, '');
        assert.equal(result.profile.pinCode, '');

        // Verify setDoc payload backfilled missing fields and updated timestamp
        assert.equal(updatedPayload.name, 'Original Customer Name');
        assert.equal(updatedPayload.phone, '+91 98765 00000');
        assert.equal(updatedPayload.updatedAt, 'MOCK_BACKFILL_TIMESTAMP');
    });

    test('2b. evaluateProfileBackfill pure logic verifies missing vs complete data', () => {
        const user = { uid: 'user_eval_1', email: 'eval@pearlvera.com', displayName: 'Eval User' };
        
        // Null data -> needs backfill with defaults
        const fromNull = evaluateProfileBackfill(null, user);
        assert.equal(fromNull.needsBackfill, true);
        assert.equal(fromNull.mergedProfile.email, 'eval@pearlvera.com');
        assert.equal(fromNull.mergedProfile.name, 'Eval User');
        assert.deepEqual(fromNull.mergedProfile.addresses, []);

        // Fully populated data -> does not need backfill
        const fullData = {
            uid: 'user_eval_1',
            name: 'Eval User',
            email: 'eval@pearlvera.com',
            phone: '9876543210',
            address: '123 Street',
            city: 'City',
            state: 'State',
            pinCode: '123456',
            addresses: [],
        };
        const fromFull = evaluateProfileBackfill(fullData, user);
        assert.equal(fromFull.needsBackfill, false);
    });

    test('3. Complete profile does not trigger unnecessary setDoc writes', async () => {
        const completeData = {
            uid: 'user_complete_303',
            name: 'Complete Customer',
            email: 'complete@pearlvera.com',
            phone: '9988776655',
            address: '50 Park Street',
            city: 'Kolkata',
            state: 'West Bengal',
            pinCode: '700016',
            addresses: [],
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
        };

        let setDocCalled = false;
        const mockGetDoc = async () => ({
            exists: () => true,
            data: () => completeData,
        });
        const mockSetDoc = async () => {
            setDocCalled = true;
        };

        const result = await executeProfileSync(
            { uid: 'user_complete_303' },
            mockGetDoc,
            mockSetDoc
        );

        assert.equal(result.wasCreated, false);
        assert.equal(result.wasBackfilled, false);
        assert.equal(setDocCalled, false, 'No setDoc should be issued when profile is already complete');
        assert.equal(result.profile.phone, '9988776655');
    });
});

describe('Production CheckoutForm Prefill Logic (components/checkout/CheckoutForm.tsx)', () => {
    test('4. Delayed profile loading while customer is actively editing does NOT overwrite entered address', async () => {
        // Customer arrives on checkout and immediately types their delivery address
        const currentForm = {
            fullName: 'Tara Sutaria',
            email: 'tara@pearlvera.com',
            phone: '9820098200',
            street: '7th Floor, Silver Arch',
            city: 'Mumbai',
            state: 'Maharashtra',
            pinCode: '400050',
        };

        // Simulate delayed Firestore profile fetch (e.g. 500ms network roundtrip)
        // Profile contains previous/old account information
        const delayedProfile = await new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    name: 'Old Account Name',
                    email: 'old.account@pearlvera.com',
                    phone: '1111111111',
                    street: 'Old Family Residence',
                    city: 'Old City',
                    state: 'Old State',
                    pinCode: '999999',
                });
            }, 10);
        });

        const authUser = { displayName: 'Tara Sutaria', email: 'tara@pearlvera.com' };

        // Production function call from CheckoutForm
        const updates = calculateNonDestructivePrefill(currentForm, delayedProfile, authUser);

        // Crucial: updates must be EMPTY because all fields in currentForm are already filled
        assert.deepEqual(updates, {}, 'Must not generate any overwriting updates for already-filled fields');

        const resultingForm = { ...currentForm, ...updates };
        assert.equal(resultingForm.phone, '9820098200', 'Phone must remain intact and not overwritten by old profile');
        assert.equal(resultingForm.street, '7th Floor, Silver Arch', 'Street must remain intact');
        assert.equal(resultingForm.city, 'Mumbai', 'City must remain intact');
    });

    test('5. Existing saved address selection is preserved when profile finishes loading', () => {
        // User clicked a saved address card: selectAddress populates form
        const currentFormFromSavedAddress = {
            fullName: 'Rohan Mehra',
            email: 'rohan@pearlvera.com',
            phone: '9811198111',
            street: 'Plot 45, Sector 15',
            city: 'Gurugram',
            state: 'Haryana',
            pinCode: '122001',
        };

        // Incomplete profile in Firestore (e.g. user had saved address via /account/address)
        const profileWithUndefinedRootAddress = {
            addresses: [{ id: 'saved_1' }],
            // root phone and address fields are undefined
        };

        const updates = calculateNonDestructivePrefill(
            currentFormFromSavedAddress,
            profileWithUndefinedRootAddress,
            null
        );

        assert.equal(updates.phone, undefined, 'Must not overwrite saved phone with empty string');
        assert.equal(updates.street, undefined, 'Must not overwrite saved street with empty string');
        assert.equal(updates.city, undefined, 'Must not overwrite saved city with empty string');
    });

    test('6. Newly entered address fields are correctly filled when initial form was empty', () => {
        const emptyForm = {
            fullName: '',
            email: '',
            phone: '',
            street: '',
            city: '',
            state: '',
            pinCode: '',
        };

        const completeProfile = {
            name: 'Kavita Roy',
            email: 'kavita@pearlvera.com',
            phone: '9845098450',
            address: '12 Richmond Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            pinCode: '560025',
        };

        const updates = calculateNonDestructivePrefill(emptyForm, completeProfile, null);

        assert.equal(updates.fullName, 'Kavita Roy');
        assert.equal(updates.email, 'kavita@pearlvera.com');
        assert.equal(updates.phone, '9845098450');
        assert.equal(updates.street, '12 Richmond Road');
        assert.equal(updates.city, 'Bengaluru');
        assert.equal(updates.state, 'Karnataka');
        assert.equal(updates.pinCode, '560025');
    });
});

describe('Production Checkout Submission Validation (app/checkout/page.tsx)', () => {
    test('7. Checkout validation succeeds and trims leading/trailing whitespace', () => {
        const inputWithWhitespace = {
            fullName: '  Pooja Hegde  ',
            email: '  pooja@pearlvera.com  ',
            phone: '  9876543210  ',
            street: '  Flat 301, Palm Grove  ',
            city: '  Hyderabad  ',
            state: '  Telangana  ',
            pinCode: '  500034  ',
        };

        const result = validateCheckoutSubmission(
            inputWithWhitespace,
            'fallback@pearlvera.com',
            'user_pooja_1',
            2
        );

        assert.equal(result.success, true);
        assert.equal(result.data.fullName, 'Pooja Hegde');
        assert.equal(result.data.email, 'pooja@pearlvera.com');
        assert.equal(result.data.phone, '9876543210');
        assert.equal(result.data.street, 'Flat 301, Palm Grove');
        assert.equal(result.data.city, 'Hyderabad');
        assert.equal(result.data.state, 'Telangana');
        assert.equal(result.data.pinCode, '500034');
    });

    test('8. Checkout validation rejects whitespace-only or incomplete address fields', () => {
        const invalidInputs = [
            {
                name: 'Whitespace-only fullName',
                data: { fullName: '   ', email: 'a@b.com', phone: '999', street: 's', city: 'c', state: 'st', pinCode: '123456' },
            },
            {
                name: 'Missing phone number',
                data: { fullName: 'Name', email: 'a@b.com', phone: '', street: 's', city: 'c', state: 'st', pinCode: '123456' },
            },
            {
                name: 'Whitespace-only phone',
                data: { fullName: 'Name', email: 'a@b.com', phone: '   ', street: 's', city: 'c', state: 'st', pinCode: '123456' },
            },
            {
                name: 'Whitespace-only street',
                data: { fullName: 'Name', email: 'a@b.com', phone: '999', street: ' \t ', city: 'c', state: 'st', pinCode: '123456' },
            },
            {
                name: 'Missing PIN code',
                data: { fullName: 'Name', email: 'a@b.com', phone: '999', street: 's', city: 'c', state: 'st', pinCode: '' },
            },
        ];

        for (const testCase of invalidInputs) {
            const result = validateCheckoutSubmission(testCase.data, 'a@b.com', 'user_1', 1);
            assert.equal(result.success, false, `Failed on: ${testCase.name}`);
            assert.equal(result.error, 'Please select or complete a delivery address.');
        }
    });

    test('9. Authentication enforcement: unauthenticated users are stopped with login prompt', () => {
        const validForm = {
            fullName: 'Guest User',
            email: 'guest@example.com',
            phone: '9999999999',
            street: '123 Main St',
            city: 'Mumbai',
            state: 'Maharashtra',
            pinCode: '400001',
        };

        const result = validateCheckoutSubmission(validForm, null, null, 1);
        assert.equal(result.success, false);
        assert.equal(result.error, 'Please login before placing your order.');
    });

    test('10. Email fallback: resolves authenticated user email when form email is left blank', () => {
        const formWithoutEmail = {
            fullName: 'Sameer Sen',
            email: '   ',
            phone: '9870098700',
            street: 'B-12, Green Park',
            city: 'New Delhi',
            state: 'Delhi',
            pinCode: '110016',
        };

        const result = validateCheckoutSubmission(
            formWithoutEmail,
            'sameer.auth@pearlvera.com',
            'user_sameer_9',
            1
        );

        assert.equal(result.success, true);
        assert.equal(result.data.email, 'sameer.auth@pearlvera.com', 'Must fallback to authenticated account email');
    });
});

describe('Production Server Order Validation & Idempotency (app/api/orders/create/route.ts)', () => {
    test('11. Direct checkout address without saved address ID (addressId: null) passes server validation', () => {
        const directAddress = {
            addressId: null,
            label: null,
            fullName: 'Ananya Panday',
            phone: '9821098210',
            street: 'Bandra West',
            city: 'Mumbai',
            state: 'Maharashtra',
            pinCode: '400050',
        };

        const result = validateOrderShippingAddress(directAddress);
        assert.equal(result.valid, true);
    });

    test('12. Saved address with UUID and label passes server validation', () => {
        const savedAddress = {
            addressId: 'b7c43d22-192a-4a89-9a2c-108273615291',
            label: 'Office',
            fullName: 'Ananya Panday',
            phone: '9821098210',
            street: 'Bandra Kurla Complex',
            city: 'Mumbai',
            state: 'Maharashtra',
            pinCode: '400051',
        };

        const result = validateOrderShippingAddress(savedAddress);
        assert.equal(result.valid, true);
    });

    test('13. Server-side rejection of malformed customer or shipping information', () => {
        // Customer missing phone
        const invalidCustomer = {
            name: 'Valid Name',
            email: 'valid@example.com',
            phone: '   ',
        };
        const custResult = validateOrderCustomer(invalidCustomer);
        assert.equal(custResult.valid, false);
        assert.equal(custResult.error, 'Invalid customer information.');

        // Shipping address with non-string street
        const invalidStreet = {
            fullName: 'Valid Name',
            phone: '9876543210',
            street: 12345, // invalid type
            city: 'City',
            state: 'State',
            pinCode: '123456',
        };
        const streetResult = validateOrderShippingAddress(invalidStreet);
        assert.equal(streetResult.valid, false);
        assert.equal(streetResult.error, 'Invalid shipping address.');
    });

    test('14. Duplicate payment order protection using actual production logic', () => {
        // Matches the Firestore query result structure in app/api/orders/create/route.ts:
        // const existingOrders = await transaction.get(adminDb.collection('orders').where('paymentId', '==', razorpayPaymentId).limit(1));

        const emptyQueryResult = { empty: true, docs: [] };
        const checkFirstAttempt = checkDuplicatePaymentOrder(emptyQueryResult);
        assert.equal(checkFirstAttempt.isDuplicate, false, 'First attempt with unique payment ID must proceed');

        const existingQueryResult = {
            empty: false,
            docs: [{ id: 'order_previously_created_789' }],
        };
        const checkDuplicateAttempt = checkDuplicatePaymentOrder(existingQueryResult);
        assert.equal(checkDuplicateAttempt.isDuplicate, true, 'Subsequent attempt must be flagged as duplicate');
        assert.equal(checkDuplicateAttempt.orderId, 'order_previously_created_789');
    });

    test('15. validatePaymentClaim enforces orderId, userId, and razorpayOrderId integrity', () => {
        const validClaim = {
            paymentId: 'pay_valid_123',
            orderId: 'order_verified_999',
            userId: 'user_aarav_1',
            razorpayOrderId: 'order_rzp_abc',
            status: 'completed',
        };

        const result = validatePaymentClaim(validClaim, {
            paymentId: 'pay_valid_123',
            userId: 'user_aarav_1',
            razorpayOrderId: 'order_rzp_abc',
        });

        assert.equal(result.valid, true);
        assert.equal(result.orderId, 'order_verified_999');
    });

    test('16. validatePaymentClaim rejects cross-user claim hijacking or order tampering', () => {
        const legitimateClaim = {
            paymentId: 'pay_shared_123',
            orderId: 'order_verified_999',
            userId: 'user_victim_1',
            razorpayOrderId: 'order_rzp_original',
            status: 'completed',
        };

        // Attacker attempting to claim order created by another customer
        const crossUserAttempt = validatePaymentClaim(legitimateClaim, {
            paymentId: 'pay_shared_123',
            userId: 'user_attacker_2',
            razorpayOrderId: 'order_rzp_original',
        });
        assert.equal(crossUserAttempt.valid, false);
        assert.equal(crossUserAttempt.error, 'Payment claim belongs to a different customer.');

        // Attacker attempting to reuse payment for a different Razorpay order
        const orderMismatchAttempt = validatePaymentClaim(legitimateClaim, {
            paymentId: 'pay_shared_123',
            userId: 'user_victim_1',
            razorpayOrderId: 'order_rzp_different',
        });
        assert.equal(orderMismatchAttempt.valid, false);
        assert.equal(orderMismatchAttempt.error, 'Payment claim order mismatch.');

        // Corrupted claim missing order reference
        const corruptedClaim = { paymentId: 'pay_shared_123', userId: 'user_victim_1' };
        const missingOrder = validatePaymentClaim(corruptedClaim, {
            paymentId: 'pay_shared_123',
            userId: 'user_victim_1',
            razorpayOrderId: 'order_rzp_original',
        });
        assert.equal(missingOrder.valid, false);
        assert.equal(missingOrder.error, 'Payment claim contains invalid order reference.');
    });

    test('17. buildPaymentClaimPayload constructs atomic claim document with completed status', () => {
        const payload = buildPaymentClaimPayload({
            paymentId: 'pay_atomic_100',
            orderId: 'order_new_200',
            userId: 'user_customer_300',
            razorpayOrderId: 'order_rzp_400',
            amount: 349900,
            currency: 'INR',
            timestamp: 'MOCK_TIMESTAMP',
        });

        assert.equal(payload.paymentId, 'pay_atomic_100');
        assert.equal(payload.orderId, 'order_new_200');
        assert.equal(payload.userId, 'user_customer_300');
        assert.equal(payload.razorpayOrderId, 'order_rzp_400');
        assert.equal(payload.amount, 349900);
        assert.equal(payload.currency, 'INR');
        assert.equal(payload.status, 'completed');
        assert.equal(payload.createdAt, 'MOCK_TIMESTAMP');
    });
});
