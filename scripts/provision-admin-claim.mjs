#!/usr/bin/env node
/**
 * Manual CLI utility to inspect or provision the `{ admin: true }` Firebase Auth
 * custom claim for the configured administrator account (`ADMIN_UID`).
 *
 * SAFETY:
 * - Never imported by Next.js application bundles.
 * - Defaults to READ-ONLY dry-run mode unless `--apply` and `--confirm-project=<id>`
 *   matching `FIREBASE_ADMIN_PROJECT_ID` are passed explicitly.
 * - Never logs private keys or secrets.
 */

import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

function parseArgs(argv) {
    const args = { apply: false, confirmProject: '' };
    for (const arg of argv) {
        if (arg === '--apply') {
            args.apply = true;
        } else if (arg.startsWith('--confirm-project=')) {
            args.confirmProject = arg.slice('--confirm-project='.length).trim();
        }
    }
    return args;
}

async function main() {
    const { apply, confirmProject } = parseArgs(process.argv.slice(2));

    const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');
    const adminUid = process.env.ADMIN_UID?.trim();

    if (!projectId || !clientEmail || !privateKey) {
        console.error('Missing FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, or FIREBASE_ADMIN_PRIVATE_KEY.');
        process.exitCode = 1;
        return;
    }

    if (!adminUid) {
        console.error('Missing ADMIN_UID environment variable. Refusing to guess an administrator UID.');
        process.exitCode = 1;
        return;
    }

    const app =
        getApps().length > 0
            ? getApps()[0]
            : initializeApp({
                  credential: cert({ projectId, clientEmail, privateKey }),
              });

    const auth = getAuth(app);
    const user = await auth.getUser(adminUid);
    const existingClaims = user.customClaims || {};

    console.log(`Target Firebase project : ${projectId}`);
    console.log(`Target ADMIN_UID status : found (${user.disabled ? 'disabled' : 'active'})`);
    console.log(`Existing admin claim    : ${existingClaims.admin === true}`);

    if (!apply) {
        console.log('Dry run complete (no changes applied). Re-run with:');
        console.log(`  node scripts/provision-admin-claim.mjs --apply --confirm-project=${projectId}`);
        return;
    }

    if (confirmProject !== projectId) {
        console.error(`Safety check failed: --confirm-project=${confirmProject || '(empty)'} does not match ${projectId}.`);
        process.exitCode = 1;
        return;
    }

    if (existingClaims.admin === true) {
        console.log('Custom claim { admin: true } is already set; no update needed.');
        return;
    }

    await auth.setCustomUserClaims(adminUid, {
        ...existingClaims,
        admin: true,
    });

    const verified = await auth.getUser(adminUid);
    console.log(`Updated admin claim     : ${verified.customClaims?.admin === true}`);
    console.log('Administrator must sign out and sign back in (or call getIdToken(true)) to refresh their ID token.');
}

main().catch((error) => {
    console.error('Admin claim script failed:', error?.message || error);
    process.exitCode = 1;
});
