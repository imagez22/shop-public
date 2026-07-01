const { onCall, HttpsError } = require("firebase-functions/https");
const { onSchedule } = require("firebase-functions/scheduler");
const { db, logger, PAYSTACK_SECRET_KEY } = require("./config");
const { sendPush } = require("./notifications");

function formatCurrency(amount) {
    return `GH₵${Number(amount).toLocaleString("en-GH", { minimumFractionDigits: 2 })}`;
}

// Verify first installment payment and activate the hire purchase plan
exports.verifyAndActivateHirePurchase = onCall(async (request) => {
    const { hirePurchaseId, reference } = request.data ?? {};
    if (!hirePurchaseId || !reference) {
        throw new HttpsError("invalid-argument", "hirePurchaseId and reference are required");
    }

    const verifyRes = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        { headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY.value()}` } }
    );
    const verifyData = await verifyRes.json();
    if (!verifyData.status || verifyData.data?.status !== "success") {
        throw new HttpsError("failed-precondition", "Paystack transaction not successful");
    }

    const authCode = verifyData.data.authorization?.authorization_code;
    const paystackEmail = verifyData.data.customer?.email;

    const hpRef = db.collection("hirePurchaseApplications").doc(hirePurchaseId);
    const hpDoc = await hpRef.get();
    if (!hpDoc.exists) throw new HttpsError("not-found", "HP application not found");

    const hp = hpDoc.data();
    if (hp.status !== "approved") {
        throw new HttpsError("failed-precondition", "Application is not in approved state");
    }

    const now = new Date();
    const payments = Array.from({ length: hp.plan }, (_, i) => {
        const due = new Date(now);
        due.setMonth(due.getMonth() + i);
        return {
            index: i + 1,
            dueDate: due.toISOString(),
            amount: hp.installmentAmount,
            status: i === 0 ? "paid" : "pending",
            paidDate: i === 0 ? now.toISOString() : null,
            paystackRef: i === 0 ? reference : null,
        };
    });

    const nextPaymentDate = new Date(now);
    nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

    await hpRef.update({
        status: "active",
        authorizationCode: authCode,
        paystackEmail,
        payments,
        paidInstallments: 1,
        nextPaymentDate: hp.plan === 1 ? null : nextPaymentDate.toISOString(),
        approvedAt: hp.approvedAt ?? now.toISOString(),
    });

    try {
        const userDoc = await db.collection("users").doc(hp.userId).get();
        await sendPush(
            userDoc.data()?.expoPushToken,
            "Hire Purchase Activated 🎉",
            `Your plan for ${hp.productName} is now active. ${hp.plan - 1} installments remaining.`
        );
    } catch (e) { logger.warn("HP activation push failed:", e); }

    return { success: true };
});

// Daily scheduler (08:00 WAT / 07:00 UTC) — charge due installments
exports.chargeHirePurchaseInstallments = onSchedule("0 7 * * *", async () => {
    const now = new Date();
    const nowStr = now.toISOString();

    const snap = await db.collection("hirePurchaseApplications")
        .where("status", "==", "active")
        .where("nextPaymentDate", "<=", nowStr)
        .get();

    if (snap.empty) { logger.info("HP scheduler: no due installments"); return; }
    logger.info(`HP scheduler: charging ${snap.size} plans`);

    await Promise.all(snap.docs.map(async (docSnap) => {
        const hp = docSnap.data();
        const installmentIndex = hp.paidInstallments + 1;
        const ref = `HP-${docSnap.id}-${installmentIndex}-${Date.now()}`;

        try {
            const chargeRes = await fetch("https://api.paystack.co/transaction/charge_authorization", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${PAYSTACK_SECRET_KEY.value()}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    authorization_code: hp.authorizationCode,
                    email: hp.paystackEmail,
                    amount: Math.round(hp.installmentAmount * 100),
                    reference: ref,
                }),
            });
            const chargeData = await chargeRes.json();

            if (chargeData.data?.status === "success") {
                const newPaid = hp.paidInstallments + 1;
                const isComplete = newPaid >= hp.plan;
                const payments = (hp.payments || []).map((p) =>
                    p.index === installmentIndex
                        ? { ...p, status: "paid", paidDate: now.toISOString(), paystackRef: ref }
                        : p
                );
                const nextDate = new Date(now);
                nextDate.setMonth(nextDate.getMonth() + 1);

                await docSnap.ref.update({
                    payments,
                    paidInstallments: newPaid,
                    status: isComplete ? "completed" : "active",
                    nextPaymentDate: isComplete ? null : nextDate.toISOString(),
                });

                try {
                    const userDoc = await db.collection("users").doc(hp.userId).get();
                    await sendPush(
                        userDoc.data()?.expoPushToken,
                        isComplete ? "Hire Purchase Complete! 🎊" : "Installment Charged",
                        isComplete
                            ? `Your hire purchase for ${hp.productName} is fully paid!`
                            : `Installment ${newPaid}/${hp.plan} charged — ${formatCurrency(hp.installmentAmount)}. ${hp.plan - newPaid} remaining.`
                    );
                } catch (e) { logger.warn("HP charge push failed:", e); }

            } else {
                const payments = (hp.payments || []).map((p) =>
                    p.index === installmentIndex ? { ...p, status: "failed" } : p
                );
                await docSnap.ref.update({ payments, status: "defaulted" });
                logger.warn(`HP charge failed for ${docSnap.id}:`, chargeData);
            }
        } catch (err) {
            logger.error(`HP charge exception for ${docSnap.id}:`, err);
        }
    }));
});
