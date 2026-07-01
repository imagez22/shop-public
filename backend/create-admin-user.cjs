const admin = require("firebase-admin");
const serviceAccount = require("./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json");

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();
const auth = admin.auth();

async function main() {
    const email = "admin@dwensgh.com";
    const password = "Daystar@01";
    const name = "DWENS Admin";

    // Create or get the Firebase Auth user
    let uid;
    try {
        const existing = await auth.getUserByEmail(email);
        uid = existing.uid;
        // Update password in case it changed
        await auth.updateUser(uid, { password });
        console.log("Auth user already exists, updated password. UID:", uid);
    } catch (e) {
        if (e.code === "auth/user-not-found") {
            const created = await auth.createUser({ email, password, displayName: name });
            uid = created.uid;
            console.log("Created Firebase Auth user. UID:", uid);
        } else {
            throw e;
        }
    }

    // Add to admins collection (grants Firestore admin access)
    await db.collection("admins").doc(uid).set({
        email,
        grantedAt: admin.firestore.FieldValue.serverTimestamp(),
        grantedBy: "OxtoIgKvyhMfpsZNVWHeEwvuDqs1",
    });
    console.log("Added to admins collection.");

    // Upsert users doc
    const usersSnap = await db.collection("users").where("firebaseUserId", "==", uid).limit(1).get();
    if (usersSnap.empty) {
        await db.collection("users").add({
            firebaseUserId: uid,
            email,
            name,
            role: "Admin",
            createdAt: new Date().toISOString(),
        });
        console.log("Created users doc.");
    } else {
        await usersSnap.docs[0].ref.update({ role: "Admin", name });
        console.log("Updated existing users doc.");
    }

    console.log("\nDone! Admin account ready:");
    console.log("  Email:    ", email);
    console.log("  UID:      ", uid);
    console.log("  Role:      Admin (not super admin)");
    process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
