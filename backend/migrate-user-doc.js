/**
 * Migrates legacy user doc at users/3 → users/{uid}
 * and ensures role = "Admin" is set.
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const serviceAccount = require('./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json');

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

const LEGACY_DOC_ID = '3';
const TARGET_UID    = 'OxtoIgKvyhMfpsZNVWHeEwvuDqs1';

async function migrate() {
    const legacyRef = db.collection('users').doc(LEGACY_DOC_ID);
    const legacySnap = await legacyRef.get();

    if (!legacySnap.exists) {
        console.log(`users/${LEGACY_DOC_ID} not found — nothing to migrate.`);
    } else {
        const data = legacySnap.data();
        const targetRef = db.collection('users').doc(TARGET_UID);
        const targetSnap = await targetRef.get();

        if (targetSnap.exists) {
            console.log(`users/${TARGET_UID} already exists — skipping copy.`);
        } else {
            await targetRef.set({
                ...data,
                role: 'Admin',
                firebaseUserId: TARGET_UID,
                migratedAt: FieldValue.serverTimestamp(),
            });
            console.log(`✅  Copied users/${LEGACY_DOC_ID} → users/${TARGET_UID}`);
        }

        await legacyRef.delete();
        console.log(`✅  Deleted legacy users/${LEGACY_DOC_ID}`);
    }

    // Ensure admins/{uid} doc exists
    const adminRef = db.collection('admins').doc(TARGET_UID);
    await adminRef.set({
        name: 'Joshua',
        email: 'aklijoshuaericy@gmail.com',
        createdAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    console.log(`✅  admins/${TARGET_UID} created/updated`);

    process.exit(0);
}

migrate().catch(err => {
    console.error('❌  Migration failed:', err.message);
    process.exit(1);
});
