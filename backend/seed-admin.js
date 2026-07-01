/**
 * DWENS — Seed an admin user
 *
 * Usage:
 *   node seed-admin.js <firebase-uid> [displayName]
 *
 * Example:
 *   node seed-admin.js abc123uid "Joshua"
 *
 * Get your Firebase UID from:
 *   Firebase Console → Authentication → Users → copy the User UID
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const serviceAccount = require('./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json');

initializeApp({ credential: cert(serviceAccount) });

const db = getFirestore();

async function seedAdmin() {
    const uid = process.argv[2];
    const name = process.argv[3] || 'Admin';

    if (!uid) {
        console.error('❌  Usage: node seed-admin.js <firebase-uid> [displayName]');
        console.error('   Find your UID in Firebase Console → Authentication → Users');
        process.exit(1);
    }

    try {
        await db.collection('admins').doc(uid).set({
            name,
            createdAt: FieldValue.serverTimestamp(),
        });

        const userRef = db.collection('users').doc(uid);
        const userSnap = await userRef.get();
        if (userSnap.exists) {
            await userRef.update({ role: 'admin' });
        }

        console.log(`✅  Admin seeded: admins/${uid} (${name})`);
        console.log('   The admin dashboard will now be accessible for this user.');
        process.exit(0);
    } catch (err) {
        console.error('❌  Failed to seed admin:', err.message);
        process.exit(1);
    }
}

seedAdmin();
