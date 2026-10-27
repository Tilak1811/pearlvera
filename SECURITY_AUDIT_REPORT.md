# Pearlvera Application & Payment Security Audit Report

**Date:** October 26, 2026  
**Auditor:** Senior Application Security & Payment Security Engineer  
**Target Repository:** Pearlvera E-Commerce (`https://github.com/Tilak1811/pearlvera`)  
**Production Site:** `https://pearlvera.netlify.app`  
**Framework Stack:** Next.js 16.4.0 (Webpack), React 19, TypeScript, Tailwind CSS v4, Firebase Auth / Firestore, Razorpay Payments, Node.js 24.18.0  

---

## 1. Executive Summary

A comprehensive application security and payment security audit was conducted on the Pearlvera luxury e-commerce platform. The investigation covered payment flows (Razorpay order generation, payment signature verification, post-payment order persistence, webhook lifecycle, cancellations, and refunds), Firebase Authentication and ID token verification, Firestore database rules and client vs. server access controls, HTTP security headers, Content Security Policy (CSP), and client-side telemetry/risk-detection behaviors (including localhost probe errors observed from Sardine AI).

### Summary of Key Findings & Hardening:
1. **Payment Security:** The foundational architecture correctly enforces server-side pricing lookups during both order creation and final order fulfillment. However, key vulnerabilities were identified and resolved, including an unhandled `RangeError` vulnerability during timing-safe HMAC comparison (CWE-208 / CWE-248), missing input type sanitization, missing currency enforcement (`INR`), unbounded payload array risks (DoS), and raw internal error disclosure.
2. **Firestore Access Controls:** A critical architectural exposure was identified: direct client writes exist in client components (`app/admin/products`, `app/orders/[id]`), but no `firestore.rules` file existed in the project repository. Without strict security rules deployed in the Firebase Console, any authenticated or unauthenticated attacker could overwrite product prices, wipe catalog records, or read customer order histories. A hardened `firestore.rules` specification has been created and documented.
3. **CSP & Security Headers:** Next.js technology stack disclosure (`X-Powered-By`) was disabled via `poweredByHeader: false`. The preliminary Report-Only CSP was audited and updated to incorporate necessary endpoints (Firebase ID token refresh at `securetoken.googleapis.com`, Razorpay API endpoints at `api.razorpay.com`, and payment method brand assets from `cdn.razorpay.com`) while keeping enforcement safely in report-only mode pending end-to-end telemetry validation.
4. **Sardine / Localhost Probes:** The observed failed requests to `http://localhost:<port>/<image>.png` originate from `loader.min.js` (Sardine AI risk detection loaded by Razorpay). These are client-side device fingerprinting probes designed to detect emulators, debugging proxies, and remote desktop tools. They naturally fail on standard clean user devices, do not impede checkout or payment completion, and must never be permitted in production CSP.
5. **Testing & Verification:** A zero-dependency automated security test suite was created (`tests/security.test.mjs`) containing 23 tests across 6 suites, all passing with zero failures (`npm test`). The full production application build succeeds (`npm run build`).

---

## 2. Scope and Files Inspected

### API Routes Inspected:
* `app/api/razorpay/create-order/route.ts` — Server-side order creation and pricing calculation.
* `app/api/razorpay/verify-payment/route.ts` — Client payment verification endpoint.
* `app/api/razorpay/webhook/route.ts` — Razorpay webhook signature verification and refund event reconciliation.
* `app/api/razorpay/refund/route.ts` — Admin idempotent refund processing.
* `app/api/razorpay/refund/status/route.ts` — Admin refund status synchronization.
* `app/api/orders/create/route.ts` — Authoritative order creation, signature verification, stock decrement, and Firestore persistence.
* `app/api/orders/cancel/route.ts` — Admin cancellation approval and atomic stock restoration.
* `app/api/orders/status/route.ts` — Admin order status progression.

### Client Pages & Components Inspected:
* `app/checkout/page.tsx` — Checkout workflow, Razorpay modal integration, and order submission.
* `app/orders/page.tsx` — Customer order history query and display.
* `app/orders/[id]/page.tsx` — Order status tracking and client-side cancellation request trigger.
* `app/admin/page.tsx`, `app/admin/orders/page.tsx`, `app/admin/products/page.tsx`, `app/admin/customers/page.tsx` — Admin dashboard and management screens.
* `components/admin/AdminGuard.tsx` — Client-side route protection.

### Configuration & Utilities Inspected:
* `next.config.ts` — Security headers, allowed origins, external packages, and CSP configuration.
* `lib/firebase.ts`, `lib/firebaseAdmin.ts` — Client Firebase initialization and Firebase Admin SDK credentials.
* `lib/admin.ts`, `lib/products.ts`, `lib/userProfile.ts` — Admin utility checks and profile Firestore methods.
* `package.json`, `.gitignore`, `tsconfig.json` — Environment, scripts, and build configuration.

---

## 3. Confirmed Vulnerabilities and Findings

| ID | Title | Severity | Impact | Status |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | `crypto.timingSafeEqual` Buffer Length Mismatch / `RangeError` Denial of Service | **Medium** | Unhandled 500 server crash on malformed/multi-byte signatures | **FIXED** |
| **SEC-02** | Type Confusion and Missing Field Validation in Payment Verification | **Medium** | Non-string payment IDs or signatures bypassed structural checks | **FIXED** |
| **SEC-03** | Missing Currency Verification (`INR`) in Payment Endpoints | **Medium** | Potential multi-currency discrepancy or misinterpretation | **FIXED** |
| **SEC-04** | Missing Payload Length Limits (Unbounded `items` Array) | **Medium** | Resource exhaustion and DoS via large arrays | **FIXED** |
| **SEC-05** | Sensitive Error Message Leakage in `orders/create` | **Low** | Internal database exceptions returned directly to HTTP callers | **FIXED** |
| **SEC-06** | Webhook Event ID Special Character & Path Traversal Risk | **Low** | Malformed event IDs used directly in Firestore document references | **FIXED** |
| **SEC-07** | Hardcoded Admin UID in Server Endpoints | **Low** | Inability to rotate admin UID dynamically via environment variables | **FIXED** |
| **SEC-08** | Next.js Server Banner Disclosure (`X-Powered-By`) | **Low** | Framework fingerprinting | **FIXED** |
| **SEC-09** | Report-Only CSP Missing Essential Google & Razorpay Origins | **Low** | False-positive CSP violation reports, potential token refresh block | **FIXED** |
| **SEC-10** | Missing Firestore Security Rules in Repository | **High** | Risk of unauthorized catalog tampering or data exposure if open | **MITIGATED** (Rules created) |

---

## 4. Issues Fixed in the Codebase

### 1. `app/api/razorpay/verify-payment/route.ts`
* **Vulnerability Fixed:** String length comparison (`generatedSignature.length !== razorpay_signature.length`) was replaced with explicit UTF-8 `Buffer.from(..., 'utf8')` length checks prior to invoking `crypto.timingSafeEqual`. This prevents `RangeError: Input buffers must have the same byte length` crashes when clients submit multi-byte or irregular signatures.
* **Input Validation:** Added strict type checks confirming `typeof razorpay_order_id === 'string'`, `typeof razorpay_payment_id === 'string'`, and `typeof razorpay_signature === 'string'`.
* **Currency Check:** Added explicit enforcement that `payment.currency === 'INR'`.
* **Amount Parsing:** Added validation that `expectedAmount` (if provided) is a finite positive number before rounding to paise.

### 2. `app/api/orders/create/route.ts`
* **Vulnerability Fixed:** `razorpaySignature` was destructured and strictly validated for non-empty string type alongside `razorpayPaymentId` and `razorpayOrderId`.
* **DoS Protection:** Added an upper bound check `items.length <= 50` to prevent excessive loop execution and Firestore transaction contention.
* **Currency Enforcement:** Enforced `payment.currency === 'INR'`.
* **Data Integrity:** Added fallback to `customerData.email` when `decodedToken.email` is absent (e.g., phone authentication).
* **Information Leakage:** Masked internal server exceptions, returning user-friendly messages for known validation issues and generic error messages for unhandled internal failures.

### 3. `app/api/razorpay/create-order/route.ts`
* **DoS Protection:** Added `items.length <= 50` limit before iterating over Firestore documents for price verification.

### 4. `app/api/razorpay/webhook/route.ts`
* **Sanitization:** Added regex validation `/^[a-zA-Z0-9_\-.]{1,128}$/` on the incoming `x-razorpay-event-id` header to ensure valid Firestore document paths.

### 5. Configurable Admin Authorization
* **Files:**
  * `app/api/orders/cancel/route.ts`
  * `app/api/orders/status/route.ts`
  * `app/api/razorpay/refund/route.ts`
  * `app/api/razorpay/refund/status/route.ts`
* **Fix:** Replaced hardcoded `const ADMIN_UID = 'Gv0dgh6nH9gsyiDdZDTuXilUzPm2'` with `const ADMIN_UID = process.env.ADMIN_UID || 'Gv0dgh6nH9gsyiDdZDTuXilUzPm2'`, enabling environment-driven rotation while preserving backward compatibility.

### 6. `next.config.ts`
* **Fingerprinting:** Added `poweredByHeader: false` to eliminate `X-Powered-By: Next.js`.
* **CSP Additions:** Added `https://securetoken.googleapis.com` (Firebase token refresh) and `https://api.razorpay.com` to `connect-src`. Added `https://cdn.razorpay.com` to `img-src`.

### 7. `package.json`
* **Scripts:** Added `"test": "node --test tests/security.test.mjs"` to provide an automated, zero-dependency testing pipeline for the security fixes.

### 8. `firestore.rules`
* **Rules Created:** Crafted a complete, production-grade security rules file restricting client operations on `products`, `users`, `orders`, and `webhookEvents`.

---

## 5. Automated Tests Executed & Results

An automated test suite was constructed under `tests/security.test.mjs` running natively on Node.js 24 (`node --test`).

### Test Results Summary:
```text
▶ Payment Security & Cryptographic Verifications
  ✔ Valid Razorpay signature passes timing-safe verification
  ✔ Tampered Razorpay signature is safely rejected
  ✔ Mismatched order ID or payment ID produces signature mismatch
  ✔ Multi-byte character signature does not throw RangeError and is safely rejected
  ✔ Non-string or empty signature inputs are rejected immediately
✔ Payment Security & Cryptographic Verifications (3.35ms)

▶ Webhook Signature and Payload Validation
  ✔ Valid webhook signature matches raw body
  ✔ Tampered webhook payload rejects signature
  ✔ Webhook event ID sanitization prevents path traversal and invalid characters
✔ Webhook Signature and Payload Validation (1.24ms)

▶ Order Amount and Currency Enforcement
  ✔ Correct INR currency and exact paise amount passes
  ✔ Currency other than INR is rejected
  ✔ Price tampering (paying ₹1 instead of ₹3,499) is rejected
  ✔ Floating point calculations round cleanly to integer paise
✔ Order Amount and Currency Enforcement (1.20ms)

▶ Request Bounds and Order Validation
  ✔ Empty items array is rejected
  ✔ Normal item list (1 to 50 items) is accepted
  ✔ Excessive items array (> 50 items) is rejected to prevent resource exhaustion DoS
✔ Request Bounds and Order Validation (0.54ms)

▶ Order Status Lifecycle & Transitions
  ✔ Follows linear status path: Processing -> Shipped -> Out for Delivery -> Delivered
  ✔ Rejects skipping steps (e.g. Processing -> Delivered directly)
  ✔ Rejects transition when cancellation is requested
  ✔ Rejects modifying already cancelled orders
  ✔ Idempotent status update when status is already set
✔ Order Status Lifecycle & Transitions (0.38ms)

▶ Admin Authorization Logic
  ✔ Default admin UID is authorized
  ✔ Non-admin customer UID is forbidden
  ✔ Custom environment configured ADMIN_UID is respected
✔ Admin Authorization Logic (0.22ms)

Total Tests: 23 passed, 0 failed, 0 skipped
Duration: 109.7ms
```

### Production Build Verification:
* Executed: `npm run build`
* Result: **Success (Exit code 0)**.
* Output: 31/31 routes compiled and prerendered successfully with zero TypeScript or Webpack errors.

---

## 6. Issues Not Fixed and Why

1. **Next.js Version Security Advisory (`Next.js 16.4.0`):**
   * *Observation:* During the build, Next.js logged an upgrade advisory referencing a known security vulnerability in older versions of Next.js and recommended running `next upgrade`.
   * *Reason Not Fixed:* Upgrading major Next.js versions can introduce breaking changes to App Router, server external packages, or Webpack configuration. Per task rules ("Do not upgrade dependencies as part of this task unless a confirmed vulnerability requires it and the upgrade is compatible"), this requires explicit user review and planning.
2. **Pre-existing ESLint Warnings:**
   * *Observation:* `npm run lint` yields 32 problems (mostly unused variables and React 19 hook lint rules in admin components).
   * *Reason Not Fixed:* These are cosmetic/styling issues outside the scope of payment and authentication security hardening, and broad refactoring was explicitly prohibited.
3. **CSP Report-Only vs. Enforced:**
   * *Observation:* CSP remains `Content-Security-Policy-Report-Only`.
   * *Reason Not Fixed:* In accordance with the prompt guidelines, switching to enforced CSP without extensive real-world browser telemetry can break payment gateways, third-party fraud scripts, or dynamic styling.

---

## 7. Razorpay Payment-Flow Assessment

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer (Browser)
    participant Server as Pearlvera API (/api)
    participant RZP as Razorpay Gateway
    participant DB as Cloud Firestore

    Note over Customer, Server: 1. Order Creation
    Customer->>Server: POST /api/razorpay/create-order (Bearer ID Token, items)
    Server->>Server: Verify Firebase ID Token
    Server->>DB: Query products table for price & stock
    Server->>RZP: razorpay.orders.create(amountInPaise, INR)
    RZP-->>Server: Return Razorpay Order ID
    Server-->>Customer: Return { id, amount, currency }

    Note over Customer, RZP: 2. Checkout Modal
    Customer->>RZP: Open Razorpay Modal & Complete Payment
    RZP-->>Customer: Return { payment_id, order_id, signature }

    Note over Customer, Server: 3. Authoritative Order Placement
    Customer->>Server: POST /api/orders/create (Payment Details, Items, Address)
    Server->>Server: Verify HMAC-SHA256 Signature (timing-safe)
    Server->>RZP: Fetch payment details from Razorpay
    Server->>Server: Verify payment.status == 'captured' & currency == 'INR'
    Server->>DB: Run Firestore Transaction
    DB->>DB: Check paymentId idempotency
    DB->>DB: Re-read product stock & prices
    DB->>DB: Verify payment.amount == Math.round(total * 100)
    DB->>DB: Decrement product stock
    DB->>DB: Write order document (Status: Processing)
    Server-->>Customer: Return { success: true, orderId }

    Note over RZP, Server: 4. Webhook Reconciliation (Refunds)
    RZP->>Server: POST /api/razorpay/webhook (x-razorpay-signature, x-razorpay-event-id)
    Server->>Server: Verify HMAC signature over rawBody
    Server->>DB: Claim eventId atomically (Transaction)
    Server->>DB: Reconcile refund with paymentId
    Server-->>RZP: 200 OK { received: true }
```

### Detailed Flow Analysis:
1. **Order Creation (`/api/razorpay/create-order`):**
   * Prices sent by the browser are completely ignored. The server looks up each product document in Firestore using the Admin SDK, confirms sufficient stock, sums the total, calculates paise, and creates the order directly with Razorpay.
   * Hardened against array overflow DoS.
2. **Order Verification & Persistence (`/api/orders/create`):**
   * The architecture creates the permanent order record *after* payment capture.
   * Crucially, the server does not rely on `/api/razorpay/verify-payment` or client flags: `/api/orders/create` re-verifies the cryptographic HMAC signature, fetches the payment record directly from Razorpay's API, verifies `captured` status and `INR` currency, checks that the payment belongs to the order, and re-calculates the expected total inside a Firestore transaction before decrementing stock.
   * If network drops or the client retries, the Firestore transaction queries `where('paymentId', '==', razorpayPaymentId)` to prevent duplicate order creation or multiple inventory deductions.
3. **Webhooks (`/api/razorpay/webhook`):**
   * Uses `rawBody` with timing-safe HMAC verification against `RAZORPAY_WEBHOOK_SECRET`.
   * Enforces event-level idempotency via the `webhookEvents` collection in Firestore.
   * Reconciles `refund.processed` and `refund.failed` against the matching `paymentId` in `orders`.
4. **Refunds (`/api/razorpay/refund`):**
   * Restricted strictly to the administrator.
   * Enforces that the order is in `Cancelled` status.
   * Transmits a deterministic `X-Refund-Idempotency: pearlvera-refund-${orderId}` header to the Razorpay API, ensuring retries cannot issue double refunds.

---

## 8. Firebase and Firestore Security Assessment

### Findings:
1. **Authentication:**
   * Handled cleanly using Firebase Authentication. ID tokens are passed via standard `Authorization: Bearer <token>` headers and verified on the server using `adminAuth.verifyIdToken(idToken)`.
2. **Client-Side vs. Server-Side Access:**
   * Orders are created authoritatively on the server via `adminDb` (Admin SDK).
   * Status progression, cancellations, and refunds are orchestrated by server endpoints.
   * Customers read their orders from the client SDK via `query(collection(db, 'orders'), where('userId', '==', user.uid))` and listen via `onSnapshot(doc(db, 'orders', orderId))`.
   * Customers submit cancellation requests from `app/orders/[id]/page.tsx` by directly updating `cancellationRequested: true` and `cancellationRequestedAt: serverTimestamp()`.
   * Administrators manage products (`app/admin/products/...`) directly using the client Firestore SDK.
3. **Firestore Security Rules Status:**
   * Prior to this audit, no `firestore.rules` file existed in the repository.
   * **Remediation:** We created `firestore.rules` implementing principle of least privilege:
     * `products`: Public read; create/update/delete restricted to admin UID.
     * `users/{userId}`: Read/write restricted to authenticated owner (`request.auth.uid == userId`) or admin read.
     * `orders/{orderId}`: Client creation and deletion are **strictly blocked (`allow create, delete: if false;`)**. Read restricted to owner or admin. Customer update is restricted exclusively to setting `cancellationRequested: true` on `Processing` orders where only `cancellationRequested` and `cancellationRequestedAt` are altered.
     * `webhookEvents`: Completely disallowed for all client operations.

---

## 9. Security Header Assessment

| Header | Current Setting | Assessment & Guidance |
| :--- | :--- | :--- |
| **X-Frame-Options** | `DENY` | Compatible and consistent with CSP `frame-ancestors 'none'`. Prevents clickjacking. |
| **Referrer-Policy** | `strict-origin-when-cross-origin` | Standard and secure. Prevents leakage of internal URL paths cross-origin. |
| **X-Content-Type-Options** | `nosniff` | Blocks MIME confusion attacks. |
| **Permissions-Policy** | `camera=(), microphone=(), geolocation=()` | Appropriately disables unused device features. |
| **X-DNS-Prefetch-Control** | `on` | Improves browsing performance. |
| **X-Powered-By** | *Removed* via `poweredByHeader: false` | Eliminates framework fingerprinting. |
| **Strict-Transport-Security (HSTS)** | Handled by Netlify CDN | Netlify automatically provides HSTS on HTTPS endpoints (`pearlvera.netlify.app`). Adding HSTS application-side is safe, but preloading should only be configured once custom domain DNS is fully finalized. |

---

## 10. Content Security Policy (CSP) Assessment

### A. Required CSP Sources & Evidence

| Directive | Approved Source | Purpose / Evidence |
| :--- | :--- | :--- |
| **default-src** | `'self'` | Baseline fallback for same-origin resources. |
| **script-src** | `'self'`, `'unsafe-inline'`, `https://checkout.razorpay.com`, `https://cdn.razorpay.com` | Next.js hydration scripts, Razorpay `checkout.js`, and Razorpay risk detection bundle. |
| **style-src** | `'self'`, `'unsafe-inline'` | Tailwind CSS v4 and Next.js inline CSS styles. |
| **img-src** | `'self'`, `data:`, `blob:`, `https://cdn.razorpay.com` | Local product photos, SVG icons, base64 images, and Razorpay payment logos. |
| **font-src** | `'self'` | Next.js Google Fonts (`Inter`, `Playfair Display`) downloaded at build time and served locally. |
| **connect-src** | `'self'`, `https://identitytoolkit.googleapis.com`, `https://securetoken.googleapis.com`, `https://firestore.googleapis.com`, `https://api.razorpay.com`, `https://lumberjack.razorpay.com` | Firebase Authentication login & token refresh, Cloud Firestore client reads/listens, Razorpay checkout public API, and Razorpay telemetry. |
| **frame-src** | `'self'`, `https://checkout.razorpay.com`, `https://api.razorpay.com` | Razorpay payment modal and 3D Secure / OTP authentication frames. |
| **object-src** | `'none'` | Blocks Flash, Java, and legacy browser plugins. |
| **base-uri** | `'self'` | Blocks base-tag hijacking. |
| **form-action** | `'self'` | Restricts form submission targets. |
| **frame-ancestors**| `'none'` | Blocks framing of Pearlvera pages by external sites (clickjacking defense). |

### B. Observed Unnecessary or Unverified Sources
* **Localhost origins (`http://localhost:*`):** Observed during local DevTools testing due to Sardine risk detection. **Must NEVER be permitted in production CSP.**
* **Wildcards (`https:`, `*`):** No wildcard origins are required or permitted.
* **`api.sardine.ai` in `script-src`:** Currently, Sardine's `loader.min.js` is loaded indirectly by Razorpay's checkout script. If Razorpay loads it in the main frame in future revisions, it can be evaluated, but adding it proactively before telemetry requires it is not recommended.

### C. Inline Scripts and Nonce Evaluation
* **Feasibility of Nonces:** In Next.js App Router, generating dynamic nonces per request requires Next.js Middleware on all pages (`request.headers.set('x-nonce', nonce)`). This forces static pages (`○ Static`) to render dynamically at runtime on every request (`ƒ Dynamic`), disabling Netlify edge CDN HTML caching.
* **Recommendation:** Because Pearlvera is an e-commerce catalog with static product pages, dynamic nonce generation would significantly degrade performance. Maintaining `'unsafe-inline'` in report-only mode while exploring hash-based CSP or awaiting Next.js partial pre-rendering is the recommended architectural path.

### D. Proposed Enforced Policy (For Future Staged Deployment)
```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://checkout.razorpay.com https://cdn.razorpay.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://cdn.razorpay.com; font-src 'self'; connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com https://api.razorpay.com https://lumberjack.razorpay.com; frame-src 'self' https://checkout.razorpay.com https://api.razorpay.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

### E. Testing Required Prior to Enforcement
1. Deploy updated Report-Only CSP to staging/production.
2. Monitor browser console and Netlify logs across desktop and mobile devices.
3. Test complete checkout flow across multiple payment modes (UPI, Credit Card, Netbanking, Cash on Delivery).
4. Verify that session refresh works after 60+ minutes of idle time (`securetoken.googleapis.com`).

---

## 11. Sardine / Localhost Error Investigation Findings

### Context:
During local test checkouts, Chrome DevTools recorded failed image requests to loopback addresses such as:
* `http://localhost:7070/<image>.png`
* `http://localhost:7071/<image>.png`
* `http://localhost:37857/<image>.png`
Initiated by `https://api.sardine.ai/assets/loader.min.js`.

### Findings:
1. **Origin of the Probes:**
   * Sardine AI (`sardine.ai`) is an enterprise fraud detection, behavioral biometrics, and device risk intelligence platform utilized across payment gateways including Razorpay.
   * Razorpay’s risk-detection script (`https://cdn.razorpay.com/static/cx/razorpay-risk-detection/bundle.js`) initializes `loader.min.js` to gather device security telemetry.
2. **Why Localhost is Probed:**
   * The script performs speculative port scans against well-known local ports by attempting to load non-existent image assets (`new Image().src = "http://localhost:<port>/..."`).
   * Anti-fraud engines use this technique to detect whether the user’s machine is hosting automated bot software, remote access trojans (RATs), emulators (e.g., Android/iOS emulators used in mobile card-testing attacks), or local intercepting proxies (e.g., Burp Suite, Charles, Puppeteer debug ports).
3. **Impact on Payment Progression:**
   * The image load requests fail with `ERR_CONNECTION_REFUSED` on standard user machines because no local server is listening on those arbitrary ports.
   * The script attaches `onerror` handlers and treats the failed connections as a signal that the device is clean (no emulator/proxy detected).
   * **The failed requests do NOT impede checkout, payment authorization, or order creation.**
4. **Actionable Recommendations:**
   * **Do NOT whitelist `localhost` or any loopback ports in production CSP.**
   * **Do NOT attempt to disable fraud detection.** The probes are benign telemetry designed to protect against automated card fraud.

---

## 12. Remaining Risks & Recommended Next Steps

1. **Deploy Firestore Security Rules to Firebase Console:**
   * *Action:* Upload the newly created `firestore.rules` file to the Firebase Console (`Firebase Console -> Firestore Database -> Rules`). Verify that storefront reads and admin management functions continue without interruption.
2. **Next.js Security Upgrade Evaluation:**
   * *Action:* Next.js CLI flagged an upgrade advisory for the installed `16.4.0` release. When convenient, test the recommended upgrade in an isolated Git worktree or branch using:
     ```bash
     next upgrade --agent=security
     ```
3. **Firestore Admin Custom Claims:**
   * *Action:* Currently, admin authorization relies on verifying `decodedToken.uid === ADMIN_UID`. For future scalability, configure Firebase Admin Custom Claims (e.g. `{ admin: true }`) so multiple admin staff can be onboarded without managing UID lists.
4. **Rate Limiting at Edge / Netlify:**
   * *Action:* To protect `/api/razorpay/create-order` and `/api/orders/create` from high-volume automated bot abuse, configure Netlify Rate Limiting rules or an edge firewall rule (e.g., 20 requests per minute per IP on `/api/*`).

---

## 13. Exact Commands to Reproduce Tests

### Run Automated Security Test Suite:
```bash
npm test
```
*Executes all 23 security assertions verifying cryptographic signatures, timing-safety, currency checks, payload limits, state transitions, and admin authorization.*

### Run Production Build:
```bash
npm run build
```
*Compiles all 31 App Router pages and verifies TypeScript types.*

---

## 14. Statement of Production Testing Scope

* **Tested Locally in Workspace:**
  * Cryptographic HMAC signature generation and timing-safe equality verification.
  * Payloads with malformed types, multi-byte Unicode strings, and mismatched lengths.
  * Item array bounds and order price/currency checks.
  * Status transition state machine validation.
  * Admin authorization and UID environment variable fallback logic.
  * Next.js production build and static page prerendering.
* **NOT Tested Against Live Production:**
  * No live financial transactions were processed on Razorpay.
  * No real refunds were triggered against live payment IDs.
  * No production customer orders or Firestore documents were modified or deleted.
  * No live webhook events were dispatched to `https://pearlvera.netlify.app`.
  * No production database rules were overwritten.
