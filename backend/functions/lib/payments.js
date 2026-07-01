const { onCall, HttpsError } = require("firebase-functions/https");
const { admin, db, logger, PAYSTACK_SECRET_KEY } = require("./config");

function normalizePaystackAmount(amount) {
    const parsed = typeof amount === "number" ? amount : Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) throw new TypeError("Amount must be positive.");
    return Math.round(parsed * 100);
}
function normalizeCurrency(currency) {
    return (currency || "GHS").toString().trim().toUpperCase();
}
function normalizeDisplayMode(displayMode) {
    if (typeof displayMode !== "string") return "redirect";
    const n = displayMode.toLowerCase().trim();
    return n === "popup" ? "popup" : "redirect";
}
function getPaystackHeaders() {
    const key = PAYSTACK_SECRET_KEY.value();
    if (!key) throw new HttpsError("failed-precondition", "Paystack secret key not configured.");
    return { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}

function calculateShipping(cartTotal, weightKg = 0) {
    let priceFee;
    if (cartTotal >= 2000) priceFee = 50;
    else if (cartTotal >= 1000) priceFee = 30;
    else if (cartTotal >= 500) priceFee = 25;
    else if (cartTotal >= 300) priceFee = 22;
    else if (cartTotal >= 200) priceFee = 20;
    else if (cartTotal >= 50) priceFee = 15;
    else priceFee = 10;

    if (weightKg > 50) return Math.max(priceFee, 100);
    if (weightKg > 20) return Math.max(priceFee, 50);
    if (weightKg > 10) return Math.max(priceFee, 40);
    return priceFee;
}

// Server-side price calculation → initialize Paystack
exports.initializePaystackSecure = onCall(async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Login required.");

    const { items, email, currency = "GHS", callbackUrl, displayMode = "popup", channels, metadata } = request.data || {};

    if (!email || typeof email !== "string") throw new HttpsError("invalid-argument", "Valid email required.");
    if (!Array.isArray(items) || items.length === 0) throw new HttpsError("invalid-argument", "items array required.");

    let serverTotal = 0;
    const enrichedItems = [];
    for (const item of items) {
        if (!item.productId || !Number.isInteger(item.quantity) || item.quantity < 1) {
            throw new HttpsError("invalid-argument", `Invalid item: ${JSON.stringify(item)}`);
        }
        const snap = await db.collection("products").doc(item.productId).get();
        if (!snap.exists) throw new HttpsError("not-found", `Product ${item.productId} not found.`);
        const product = snap.data();
        if (product.inStock === false && !product.isPreOrder) throw new HttpsError("failed-precondition", `${product.name} is out of stock.`);
        const lineTotal = product.price * item.quantity;
        serverTotal += lineTotal;
        enrichedItems.push({
            productId: item.productId,
            quantity: item.quantity,
            price: product.price,
            productName: product.name,
            productImage: (product.images && product.images[0]) || product.image || "",
        });
    }

    const shippingFee = calculateShipping(serverTotal, 0);
    const totalWithShipping = serverTotal + shippingFee;

    const normalizedMode = normalizeDisplayMode(displayMode);
    const resolvedChannels = Array.isArray(channels) && channels.length > 0
        ? channels
        : normalizedMode === "popup" ? ["card", "bank"] : [];

    const payload = {
        email,
        amount: normalizePaystackAmount(totalWithShipping),
        currency: normalizeCurrency(currency),
    };
    if (callbackUrl) payload.callback_url = callbackUrl;
    payload.metadata = {
        ...(metadata && typeof metadata === "object" ? metadata : {}),
        payment_mode: normalizedMode,
    };
    if (resolvedChannels.length) payload.channels = resolvedChannels;

    const psRes = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: getPaystackHeaders(),
        body: JSON.stringify(payload),
    });
    const psData = await psRes.json();
    if (!psRes.ok || !psData.status) {
        logger.error("Paystack init failed:", psData);
        throw new HttpsError("internal", psData.message || "Paystack initialisation failed.");
    }

    const reference = psData.data.reference;
    await db.collection("pending_transactions").doc(reference).set({
        reference,
        userId: request.auth.uid,
        expectedAmountKobo: normalizePaystackAmount(totalWithShipping),
        expectedAmount: serverTotal,
        shippingFee,
        items: enrichedItems,
        email,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    return {
        authorizationUrl: psData.data.authorization_url,
        accessCode: psData.data.access_code,
        reference,
        displayMode: normalizedMode,
        serverTotal,
        shippingFee,
    };
});

// Create order after verifying payment server-side
exports.createSecureOrder = onCall(async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Login required.");

    const { reference, address, paymentMethod, momoNetwork, momoPhone, customerEmail } = request.data || {};

    if (!address || typeof address !== "object") throw new HttpsError("invalid-argument", "Shipping address required.");

    let orderItems = [];
    let totalAmount = 0;

    let shippingFee = 0;

    if (paymentMethod === "cash") {
        if (!request.data.items || !Array.isArray(request.data.items)) {
            throw new HttpsError("invalid-argument", "items required for cash orders.");
        }
        for (const item of request.data.items) {
            const snap = await db.collection("products").doc(item.productId).get();
            if (!snap.exists) throw new HttpsError("not-found", `Product ${item.productId} not found.`);
            const product = snap.data();
            totalAmount += product.price * item.quantity;
            orderItems.push({
                productId: item.productId,
                quantity: item.quantity,
                price: product.price,
                productName: product.name,
                productImage: (product.images && product.images[0]) || product.image || "",
            });
        }
        shippingFee = calculateShipping(totalAmount, 0);
    } else {
        if (!reference || typeof reference !== "string") {
            throw new HttpsError("invalid-argument", "Paystack reference required.");
        }
        const pendingSnap = await db.collection("pending_transactions").doc(reference).get();
        if (!pendingSnap.exists) throw new HttpsError("not-found", "Transaction not found.");
        const pending = pendingSnap.data();

        if (pending.userId !== request.auth.uid) {
            throw new HttpsError("permission-denied", "Transaction does not belong to this user.");
        }

        const psRes = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
            method: "GET",
            headers: getPaystackHeaders(),
        });
        const psData = await psRes.json();
        if (!psRes.ok || !psData.status || psData.data.status !== "success") {
            throw new HttpsError("failed-precondition", "Payment not confirmed by Paystack.");
        }
        if (psData.data.amount !== pending.expectedAmountKobo) {
            logger.error("Amount mismatch", { paid: psData.data.amount, expected: pending.expectedAmountKobo });
            throw new HttpsError("failed-precondition", "Payment amount does not match order total.");
        }

        orderItems = pending.items;
        totalAmount = pending.expectedAmount;
        shippingFee = pending.shippingFee || 0;
        await db.collection("pending_transactions").doc(reference).delete();
    }

    const usersSnap = await db.collection("users").where("firebaseUserId", "==", request.auth.uid).limit(1).get();
    const userId = usersSnap.empty ? request.auth.uid : usersSnap.docs[0].id;

    const orderNumber = `DWN-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`;

    const orderData = {
        userId,
        firebaseUserId: request.auth.uid,
        items: orderItems,
        subtotal: totalAmount,
        shippingFee,
        totalAmount: totalAmount + shippingFee,
        shippingAddress: { ...address, id: Date.now().toString() },
        status: "pending",
        statusHistory: [{ status: "pending", date: new Date().toISOString() }],
        paymentStatus: paymentMethod === "cash" ? "pending" : "paid",
        paymentMethod,
        ...(customerEmail ? { customerEmail } : {}),
        ...(momoNetwork ? { momoNetwork } : {}),
        ...(momoPhone ? { momoPhone } : {}),
        ...(reference ? { paystackReference: reference } : {}),
        orderNumber,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const orderRef = await db.collection("orders").add(orderData);
    return { orderId: orderRef.id, orderNumber };
});

// Legacy Paystack initializer (kept for backward compat)
exports.initializePaystack = onCall(async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Login required.");

    const { amount, email, currency = "GHS", callbackUrl, reference, displayMode = "popup", channels, metadata } = request.data || {};

    if (!email || typeof email !== "string") throw new HttpsError("invalid-argument", "Valid email required.");

    const normalizedMode = normalizeDisplayMode(displayMode);
    const resolvedChannels = Array.isArray(channels) && channels.length > 0
        ? channels
        : normalizedMode === "popup" ? ["card", "bank"] : [];

    const payload = { email, amount: normalizePaystackAmount(amount), currency: normalizeCurrency(currency) };
    if (callbackUrl) payload.callback_url = callbackUrl;
    if (reference) payload.reference = reference;
    payload.metadata = {
        ...(metadata && typeof metadata === "object" ? metadata : {}),
        payment_mode: normalizedMode,
    };
    if (resolvedChannels.length) payload.channels = resolvedChannels;

    const psRes = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: getPaystackHeaders(),
        body: JSON.stringify(payload),
    });
    const psData = await psRes.json();
    if (!psRes.ok || !psData.status) throw new HttpsError("internal", psData.message || "Paystack init failed.");

    return {
        authorizationUrl: psData.data.authorization_url,
        accessCode: psData.data.access_code,
        reference: psData.data.reference,
        displayMode: normalizedMode,
        paymentMode: normalizedMode === "popup" ? "popup" : "redirect",
        supportPopup: normalizedMode === "popup",
    };
});

// Verify payment amount against server-stored record
exports.verifyPaystackTransaction = onCall(async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Login required.");

    const { reference } = request.data || {};
    if (!reference || typeof reference !== "string") throw new HttpsError("invalid-argument", "Reference required.");

    const psRes = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        method: "GET",
        headers: getPaystackHeaders(),
    });
    const psData = await psRes.json();
    if (!psRes.ok || !psData.status) throw new HttpsError("internal", psData.message || "Paystack verify failed.");

    const pendingSnap = await db.collection("pending_transactions").doc(reference).get();
    if (pendingSnap.exists) {
        const pending = pendingSnap.data();
        if (pending.userId !== request.auth.uid) {
            throw new HttpsError("permission-denied", "Transaction does not belong to this user.");
        }
        if (psData.data.amount !== pending.expectedAmountKobo) {
            logger.error("Verify amount mismatch", { paid: psData.data.amount, expected: pending.expectedAmountKobo });
            throw new HttpsError("failed-precondition", "Payment amount mismatch.");
        }
    }

    return {
        status: psData.data.status,
        reference: psData.data.reference,
        amount: psData.data.amount,
        currency: psData.data.currency,
        gatewayResponse: psData.data.gateway_response,
    };
});

module.exports.normalizePaystackAmount = normalizePaystackAmount;
module.exports.normalizeCurrency = normalizeCurrency;
