const { onCall, HttpsError } = require("firebase-functions/https");
const { admin, db, logger } = require("./config");

const SUPER_ADMIN_UID = "OxtoIgKvyhMfpsZNVWHeEwvuDqs1";

exports.setAdminRole = onCall(async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Login required.");
    if (request.auth.uid !== SUPER_ADMIN_UID) {
        throw new HttpsError("permission-denied", "Only the super admin can manage admin roles.");
    }

    const { targetUid, makeAdmin } = request.data || {};
    if (!targetUid || typeof targetUid !== "string") {
        throw new HttpsError("invalid-argument", "targetUid required.");
    }
    if (typeof makeAdmin !== "boolean") {
        throw new HttpsError("invalid-argument", "makeAdmin (boolean) required.");
    }
    if (targetUid === SUPER_ADMIN_UID && !makeAdmin) {
        throw new HttpsError("failed-precondition", "Cannot revoke super admin's own admin role.");
    }

    const adminRef = db.collection("admins").doc(targetUid);
    const usersQuery = db.collection("users").where("firebaseUserId", "==", targetUid).limit(1);

    
    if (makeAdmin) {
        await adminRef.set({ grantedAt: admin.firestore.FieldValue.serverTimestamp(), grantedBy: SUPER_ADMIN_UID });
    } else {
        await adminRef.delete();
    }

    const usersSnap = await usersQuery.get();
    if (!usersSnap.empty) {
        await usersSnap.docs[0].ref.update({ role: makeAdmin ? "Admin" : "Customer" });
    }

    logger.info(`setAdminRole: ${targetUid} → ${makeAdmin ? "Admin" : "Customer"} by ${request.auth.uid}`);
    return { success: true };
});
