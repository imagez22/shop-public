const { onDocumentCreated, onDocumentUpdated } = require("firebase-functions/firestore");
const { admin, db, logger, GMAIL_USER, GMAIL_APP_PASSWORD } = require("./config");

let mailTransporter = null;
function getMailTransporter() {
    const user = GMAIL_USER.value();
    const pass = GMAIL_APP_PASSWORD.value();
    if (!user || !pass) return null;
    if (!mailTransporter) {
        const nodemailer = require("nodemailer");
        mailTransporter = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
    }
    return mailTransporter;
}

function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
}

function brandHtml(body) {
    return `
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;">
        <div style="background:#080808;padding:24px;text-align:center;">
            <span style="color:#D4AF37;font-size:24px;font-weight:900;letter-spacing:6px;">DWENS</span>
        </div>
        <div style="padding:24px;background:#fff;">${body}</div>
        <div style="background:#f9fafb;padding:12px;text-align:center;font-size:11px;color:#9ca3af;">
            DWENS Shop &bull; Ghana &bull; dwensgh.com
        </div>
    </div>`;
}

// Trigger: new pre-order placed
exports.onPreOrderCreated = onDocumentCreated("preorders/{preorderId}", async (event) => {
    const data = event.data?.data();
    if (!data) return;

    const transporter = getMailTransporter();
    if (!transporter) { logger.warn("Mailer not configured"); return; }

    const adminEmail = GMAIL_USER.value();
    const productName = escapeHtml(data.productName || "a product");
    const price = `GH₵${Number(data.productPrice || 0).toFixed(2)}`;
    const preorderId = event.params.preorderId;

    // Resolve customer email
    let customerEmail = data.customerEmail;
    if (!customerEmail && data.firebaseUserId) {
        try {
            const authUser = await admin.auth().getUser(data.firebaseUserId);
            customerEmail = authUser.email;
        } catch (e) {
            logger.warn("Could not resolve pre-order user email:", e.message);
        }
    }

    // Email to customer
    if (customerEmail) {
        await transporter.sendMail({
            from: `"DWENS Shop" <${adminEmail}>`,
            to: customerEmail,
            subject: `Pre-Order Confirmed — ${productName}`,
            html: brandHtml(`
                <h2 style="color:#111;margin-top:0;">Your Pre-Order is Confirmed!</h2>
                <p style="color:#555;">We've reserved your spot for <strong>${productName}</strong>.</p>
                <div style="background:#f9fafb;border-left:4px solid #D4AF37;padding:12px 16px;margin:16px 0;">
                    <p style="margin:0;font-size:15px;"><strong>Product:</strong> ${productName}</p>
                    <p style="margin:4px 0 0;font-size:15px;"><strong>Price:</strong> ${price}</p>
                    <p style="margin:4px 0 0;font-size:15px;"><strong>Status:</strong> Pending — arriving soon</p>
                </div>
                <p style="color:#555;">We'll email you the moment your item is in stock and ready to ship. No payment is charged until then.</p>
                <p style="color:#555;">Thank you for shopping with DWENS!</p>
            `),
        }).catch(e => logger.error("Pre-order customer email failed:", e));
    }

    // Email to admin
    if (adminEmail) {
        await transporter.sendMail({
            from: `"DWENS Shop" <${adminEmail}>`,
            to: adminEmail,
            subject: `🔖 New Pre-Order — ${productName}`,
            html: brandHtml(`
                <h2 style="color:#111;margin-top:0;">New Pre-Order</h2>
                <p><strong>Product:</strong> ${productName}</p>
                <p><strong>Price:</strong> ${price}</p>
                <p><strong>Customer:</strong> ${escapeHtml(customerEmail || data.firebaseUserId || "Unknown")}</p>
                <p><strong>Pre-Order ID:</strong> ${escapeHtml(preorderId)}</p>
                <p style="margin-top:20px;">
                    <a href="https://admin-sage-chi-34.vercel.app/pre-orders"
                       style="background:#080808;color:#D4AF37;padding:10px 20px;text-decoration:none;font-weight:bold;border-radius:4px;">
                       View Pre-Orders
                    </a>
                </p>
            `),
        }).catch(e => logger.error("Pre-order admin email failed:", e));
    }
});

// Trigger: product comes back in stock → notify all waiting customers
exports.onProductInStock = onDocumentUpdated("products/{productId}", async (event) => {
    const before = event.data?.before?.data();
    const after = event.data?.after?.data();
    if (!before || !after) return;

    // Only fire when inStock flips from false → true on a pre-order product
    if (before.inStock === true || after.inStock !== true) return;
    if (!after.isPreOrder) return;

    const transporter = getMailTransporter();
    if (!transporter) { logger.warn("Mailer not configured"); return; }

    const adminEmail = GMAIL_USER.value();
    const productId = event.params.productId;
    const productName = escapeHtml(after.name || "your pre-ordered item");
    const price = `GH₵${Number(after.price || 0).toFixed(2)}`;

    // Find all pending pre-orders for this product
    const snap = await db.collection("preorders")
        .where("productId", "==", productId)
        .where("status", "==", "pending")
        .get();

    if (snap.empty) { logger.info(`No pending pre-orders for product ${productId}`); return; }

    logger.info(`Notifying ${snap.size} customers that ${after.name} is in stock`);

    for (const preorderDoc of snap.docs) {
        const pd = preorderDoc.data();
        let email = pd.customerEmail;
        if (!email && pd.firebaseUserId) {
            try {
                const authUser = await admin.auth().getUser(pd.firebaseUserId);
                email = authUser.email;
            } catch (e) {
                logger.warn("Could not resolve email for pre-order:", preorderDoc.id);
                continue;
            }
        }
        if (!email) continue;

        await transporter.sendMail({
            from: `"DWENS Shop" <${adminEmail}>`,
            to: email,
            subject: `🎉 ${productName} is now in stock!`,
            html: brandHtml(`
                <h2 style="color:#111;margin-top:0;">Great news — your pre-order is ready!</h2>
                <p style="color:#555;"><strong>${productName}</strong> is now in stock and available to order.</p>
                <div style="background:#f9fafb;border-left:4px solid #22c55e;padding:12px 16px;margin:16px 0;">
                    <p style="margin:0;font-size:15px;"><strong>Product:</strong> ${productName}</p>
                    <p style="margin:4px 0 0;font-size:15px;"><strong>Price:</strong> ${price}</p>
                </div>
                <p style="margin-top:20px;">
                    <a href="https://dwensgh.com/product/${escapeHtml(productId)}"
                       style="background:#D4AF37;color:#080808;padding:12px 24px;text-decoration:none;font-weight:bold;border-radius:4px;font-size:15px;">
                       Order Now
                    </a>
                </p>
                <p style="color:#9ca3af;font-size:12px;margin-top:20px;">
                    Stock is limited — order soon to secure yours.
                </p>
            `),
        }).catch(e => logger.error(`Failed to notify ${email}:`, e));

        // Mark pre-order as notified
        await preorderDoc.ref.update({ status: "notified", notifiedAt: admin.firestore.FieldValue.serverTimestamp() });
    }
});
