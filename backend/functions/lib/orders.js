const { onDocumentCreated } = require("firebase-functions/firestore");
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

function buildOrderConfirmationHtml(order) {
    const itemRows = (order.items || []).map((item) => `
        <tr>
            <td style="padding:8px 0;border-bottom:1px solid #eee;">${escapeHtml(item.productName)}</td>
            <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
            <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">GH₵${Number(item.price || 0).toFixed(2)}</td>
        </tr>
    `).join("");

    return `
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;">
        <div style="background:#080808;padding:24px;text-align:center;">
            <span style="color:#D4AF37;font-size:24px;font-weight:900;letter-spacing:6px;">DWENS</span>
        </div>
        <div style="padding:24px;background:#fff;">
            <h2 style="color:#111;margin-top:0;">Thank you for your order!</h2>
            <p style="color:#555;">Order <strong>${escapeHtml(order.orderNumber)}</strong> has been received and is being processed.</p>
            <table style="width:100%;border-collapse:collapse;margin-top:16px;">
                <thead>
                    <tr>
                        <th style="text-align:left;border-bottom:2px solid #111;padding-bottom:8px;">Item</th>
                        <th style="text-align:center;border-bottom:2px solid #111;padding-bottom:8px;">Qty</th>
                        <th style="text-align:right;border-bottom:2px solid #111;padding-bottom:8px;">Price</th>
                    </tr>
                </thead>
                <tbody>${itemRows}</tbody>
            </table>
            <p style="text-align:right;font-size:18px;font-weight:bold;margin-top:16px;">
                Total: GH₵${Number(order.totalAmount || 0).toFixed(2)}
            </p>
            <hr style="border:none;border-top:1px solid #eee;margin:20px 0;" />
            <p style="color:#888;font-size:13px;">
                Shipping to: ${escapeHtml(order.shippingAddress?.street)}, ${escapeHtml(order.shippingAddress?.city)}, ${escapeHtml(order.shippingAddress?.region)}
            </p>
            <p style="color:#888;font-size:13px;">We'll notify you when your order ships. Thanks for shopping with DWENS.</p>
        </div>
    </div>`;
}

// Order created: increment purchaseCount on products + send confirmation email + notify admin
exports.onOrderCreated = onDocumentCreated("orders/{orderId}", async (event) => {
    const order = event.data?.data();
    if (!order) return;

    if (Array.isArray(order.items) && order.items.length > 0) {
        for (const item of order.items) {
            if (!item.productId) continue;
            try {
                const productRef = db.collection("products").doc(item.productId.toString());
                const snap = await productRef.get();
                if (!snap.exists) continue;
                const qty = item.quantity || 1;
                const currentStock = snap.data().stockQuantity ?? 0;
                const newStock = Math.max(0, currentStock - qty);
                await productRef.update({
                    purchaseCount: admin.firestore.FieldValue.increment(qty),
                    stockQuantity: newStock,
                    inStock: newStock > 0,
                });
            } catch (e) { logger.error("Failed to update product stock:", e); }
        }
    }

    try {
        const transporter = getMailTransporter();
        if (!transporter) {
            logger.warn("Mailer not configured; skipping emails.");
            return;
        }

        // Resolve customer email
        let recipientEmail = order.customerEmail;
        if (!recipientEmail && order.firebaseUserId) {
            try {
                const authUser = await admin.auth().getUser(order.firebaseUserId);
                recipientEmail = authUser.email;
            } catch (e) {
                logger.warn("Could not resolve user email:", e.message);
            }
        }

        const adminEmail = GMAIL_USER.value();
        const orderNum = order.orderNumber || event.params.orderId;
        const itemSummary = (order.items || []).map(i => `${i.productName} x${i.quantity} — GH₵${Number(i.price * i.quantity).toFixed(2)}`).join("\n");

        // Customer confirmation email
        if (recipientEmail) {
            await transporter.sendMail({
                from: `"DWENS Shop" <${adminEmail}>`,
                to: recipientEmail,
                subject: `Order Confirmed — ${orderNum}`,
                html: buildOrderConfirmationHtml(order),
            }).catch(e => logger.error("Customer email failed:", e));
            logger.info(`Customer email sent for ${event.params.orderId}`);
        }

        // Admin notification email
        if (adminEmail) {
            const addr = order.shippingAddress;
            const addrStr = addr ? `${addr.street || ""}, ${addr.city || ""}, ${addr.region || ""}, ${addr.country || ""}`.replace(/^,\s*/, "") : "Not provided";
            await transporter.sendMail({
                from: `"DWENS Shop" <${adminEmail}>`,
                to: adminEmail,
                subject: `🛍️ New Order — ${orderNum} (GH₵${Number(order.totalAmount || 0).toFixed(2)})`,
                html: `
                <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;">
                    <div style="background:#080808;padding:24px;text-align:center;">
                        <span style="color:#D4AF37;font-size:24px;font-weight:900;letter-spacing:6px;">DWENS</span>
                    </div>
                    <div style="padding:24px;background:#fff;">
                        <h2 style="color:#111;margin-top:0;">New Order Received</h2>
                        <p><strong>Order:</strong> ${escapeHtml(orderNum)}</p>
                        <p><strong>Total:</strong> GH₵${Number(order.totalAmount || 0).toFixed(2)}</p>
                        <p><strong>Payment:</strong> ${escapeHtml(order.paymentStatus || "pending")} (${escapeHtml(order.paymentMethod || "—")})</p>
                        <p><strong>Customer:</strong> ${escapeHtml(recipientEmail || order.firebaseUserId || "Unknown")}</p>
                        <p><strong>Delivery to:</strong> ${escapeHtml(addrStr)}</p>
                        <hr style="border:none;border-top:1px solid #eee;margin:16px 0;"/>
                        <pre style="font-family:monospace;font-size:13px;color:#333;">${escapeHtml(itemSummary)}</pre>
                        <p style="margin-top:20px;"><a href="https://admin-sage-chi-34.vercel.app/orders" style="background:#080808;color:#D4AF37;padding:10px 20px;text-decoration:none;font-weight:bold;border-radius:4px;">View in Admin Panel</a></p>
                    </div>
                </div>`,
            }).catch(e => logger.error("Admin email failed:", e));
            logger.info(`Admin email sent for ${event.params.orderId}`);
        }
    } catch (error) {
        logger.error("Failed to send order emails:", error);
    }
});
