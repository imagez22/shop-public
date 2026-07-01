const { onDocumentWritten } = require("firebase-functions/firestore");
const { admin, db, logger } = require("./config");

async function sendPush(pushToken, title, body, data = {}) {
    if (!pushToken || !pushToken.startsWith("ExponentPushToken")) return;
    try {
        await fetch("https://exp.host/--/api/v2/push/send", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({ to: pushToken, sound: "default", title, body, data }),
        });
    } catch (err) {
        logger.warn("Push send failed", { err: err?.message });
    }
}

// Push notification on order status change
exports.onOrderStatusChanged = onDocumentWritten("orders/{orderId}", async (event) => {
    const before = event.data?.before?.data();
    const after = event.data?.after?.data();
    if (!after || before?.status === after.status) return;

    const firebaseUserId = after.firebaseUserId || after.userId;
    if (!firebaseUserId) return;

    let pushToken;
    try {
        const userSnap = await db.collection("users").doc(firebaseUserId).get();
        pushToken = userSnap.data()?.expoPushToken;
    } catch { return; }

    const statusMessages = {
        confirmed: { title: "Order Confirmed ✅", body: `Your order #${after.orderNumber || event.params.orderId.slice(0, 8)} has been confirmed!` },
        processing: { title: "Order Processing 🔧", body: "We're getting your order ready for dispatch." },
        shipped: { title: "Order Shipped 🚚", body: "Your order is on its way! Track it in the DWENS app." },
        delivered: { title: "Order Delivered 🎉", body: "Your DWENS order has been delivered. Enjoy!" },
        cancelled: { title: "Order Cancelled", body: `Order #${after.orderNumber || event.params.orderId.slice(0, 8)} has been cancelled.` },
    };

    const msg = statusMessages[after.status];
    if (!msg) return;

    await sendPush(pushToken, msg.title, msg.body, { orderId: event.params.orderId, screen: "orders" });
    logger.info("Push sent", { orderId: event.params.orderId, status: after.status });
});

// Keep searchTokens + metadata/brands in sync whenever a product is written
exports.onProductWritten = onDocumentWritten("products/{productId}", async (event) => {
    const before = event.data?.before;
    const after  = event.data?.after;

    // ── 1. searchTokens ────────────────────────────────────────────────────────
    if (after?.exists) {
        const data = after.data();
        function tokenize(text) {
            return String(text || "").toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length > 1);
        }
        // Name and brand first (higher priority) — description last, truncated to avoid crowding
        const tokenSet = new Set([
            ...tokenize(data.name),
            ...tokenize(data.brand),
            ...tokenize(data.category),
            ...tokenize(data.subCategory),
            ...tokenize(String(data.description || "").slice(0, 300)),
        ]);
        const searchTokens = Array.from(tokenSet).slice(0, 60);
        const existing = Array.isArray(data.searchTokens) ? data.searchTokens : [];
        const same = existing.length === searchTokens.length && existing.every(t => searchTokens.includes(t));
        if (!same) await after.ref.update({ searchTokens });
    }

    // ── 2. metadata/brands (single-doc, avoids full-scan in getBrands) ────────
    const brandBefore = before?.exists ? (before.data().brand || null) : null;
    const brandAfter  = after?.exists  ? (after.data().brand  || null) : null;

    if (brandBefore !== brandAfter) {
        const brandsRef = db.collection('metadata').doc('brands');
        const { FieldValue } = admin.firestore;
        try {
            if (brandAfter) {
                await brandsRef.set({ list: FieldValue.arrayUnion(brandAfter) }, { merge: true });
            }
            if (brandBefore) {
                const stillUsed = await db.collection('products')
                    .where('brand', '==', brandBefore).limit(1).get();
                if (stillUsed.empty) {
                    await brandsRef.set({ list: FieldValue.arrayRemove(brandBefore) }, { merge: true });
                }
            }
        } catch (err) {
            logger.warn('metadata/brands update failed', { err: err?.message });
        }
    }
});

module.exports.sendPush = sendPush;
