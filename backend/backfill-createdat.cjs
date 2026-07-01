#!/usr/bin/env node
// One-time migration: backfill createdAt on products that don't have it.
// Run once: node backfill-createdat.js
const admin = require('firebase-admin');
const serviceAccount = require('./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json');

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

async function run() {
    const snap = await db.collection('products').get();
    const missing = snap.docs.filter(d => !d.data().createdAt);
    console.log(`Found ${snap.size} products, ${missing.length} missing createdAt`);

    if (missing.length === 0) { console.log('Nothing to do.'); process.exit(0); }

    const BATCH_SIZE = 500;
    let count = 0;
    for (let i = 0; i < missing.length; i += BATCH_SIZE) {
        const batch = db.batch();
        missing.slice(i, i + BATCH_SIZE).forEach(d => {
            batch.update(d.ref, { createdAt: admin.firestore.FieldValue.serverTimestamp() });
        });
        await batch.commit();
        count += Math.min(BATCH_SIZE, missing.length - i);
        console.log(`  Backfilled ${count}/${missing.length}...`);
    }
    console.log('Done.');
    process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1); });
