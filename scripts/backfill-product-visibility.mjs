#!/usr/bin/env node
/**
 * Manual CLI utility to backfill `visible: true` on legacy Firestore `products`
 * documents that do not currently define a boolean `visible` field.
 *
 * SAFETY:
 * - Never imported by Next.js application bundles.
 * - Defaults to READ-ONLY dry-run inspection unless `--apply` and
 *   `--confirm-project=<id>` matching `FIREBASE_ADMIN_PROJECT_ID` are passed.
 * - Never overwrites documents where `visible` is already `true` or `false`.
 */

import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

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

    if (!projectId || !clientEmail || !privateKey) {
        console.error('Missing FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, or FIREBASE_ADMIN_PRIVATE_KEY.');
        process.exitCode = 1;
        return;
    }

    const app =
        getApps().length > 0
            ? getApps()[0]
            : initializeApp({
                  credential: cert({ projectId, clientEmail, privateKey }),
              });

    const db = getFirestore(app);
    const snapshot = await db.collection('products').get();

    const toBackfill = snapshot.docs.filter((doc) => typeof doc.data().visible !== 'boolean');
    const explicitVisible = snapshot.docs.filter((doc) => doc.data().visible === true).length;
    const explicitHidden = snapshot.docs.filter((doc) => doc.data().visible === false).length;

    console.log(`Target Firebase project     : ${projectId}`);
    console.log(`Total products scanned      : ${snapshot.size}`);
    console.log(`Already visible === true    : ${explicitVisible}`);
    console.log(`Already visible === false   : ${explicitHidden}`);
    console.log(`Missing boolean visible     : ${toBackfill.length}`);

    for (const doc of toBackfill) {
        console.log(`  - ${doc.id} (current visible=${String(doc.data().visible)})`);
    }

    if (!apply) {
        console.log('Dry run complete (no Firestore documents modified). To apply:');
        console.log(`  node scripts/backfill-product-visibility.mjs --apply --confirm-project=${projectId}`);
        return;
    }

    if (confirmProject !== projectId) {
        console.error(`Safety check failed: --confirm-project=${confirmProject || '(empty)'} does not match ${projectId}.`);
        process.exitCode = 1;
        return;
    }

    if (toBackfill.length === 0) {
        console.log('All products already have an explicit boolean visible field.');
        return;
    }

    const batch = db.batch();
    for (const doc of toBackfill) {
        batch.update(doc.ref, {
            visible: true,
            updatedAt: FieldValue.serverTimestamp(),
        });
    }
    await batch.commit();

    console.log(`Backfilled visible=true on ${toBackfill.length} product document(s).`);
}

main().catch((error) => {
    console.error('Product visibility backfill failed:', error?.message || error);
    process.exitCode = 1;
});
