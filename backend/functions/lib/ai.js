const { onRequest } = require("firebase-functions/https");
const { logger, ANTHROPIC_API_KEY } = require("./config");

const ALLOWED_ORIGINS = [
    "https://shop-5048b.web.app",
    "https://shop-5048b.firebaseapp.com",
    "http://localhost:8081",
    "http://localhost:8082",
    "http://localhost:3000",
];

function setCorsHeaders(req, res) {
    const origin = req.headers.origin;
    if (ALLOWED_ORIGINS.includes(origin)) {
        res.set("Access-Control-Allow-Origin", origin);
    }
    res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

const SYSTEM_PROMPT = `You are a helpful customer support assistant for DWENS Shop, a Ghanaian electronics and gadgets store.
Key information:
- Prices in Ghana Cedis (GH₵). Delivery across Ghana.
- Payment: Paystack (card, mobile money), WhatsApp order.
- Pre-orders ship within 60 days.
- Urgent help: WhatsApp +233500569393
Be friendly, concise. If unsure about specifics, direct to WhatsApp.`;

exports.aiChat = onRequest({ maxInstances: 5 }, async (req, res) => {
    setCorsHeaders(req, res);
    if (req.method === "OPTIONS") { res.status(204).send(""); return; }
    if (req.method !== "POST") { res.status(405).json({ error: "Method not allowed" }); return; }

    const { messages } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
        res.status(400).json({ error: "messages must be an array of 1–20 items" });
        return;
    }
    for (const m of messages) {
        if (!["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 1000) {
            res.status(400).json({ error: "Invalid message: role must be user/assistant, content ≤1000 chars" });
            return;
        }
    }

    try {
        const { default: Anthropic } = await import("@anthropic-ai/sdk");
        const client = new Anthropic({ apiKey: ANTHROPIC_API_KEY.value() });
        const response = await client.messages.create({
            model: "claude-haiku-4-5-20251001",
            max_tokens: 512,
            system: SYSTEM_PROMPT,
            messages: messages.map(m => ({ role: m.role, content: m.content.trim() })),
        });
        res.json({ response: response.content[0].text });
    } catch (error) {
        logger.error("AI chat error:", error);
        res.status(500).json({
            error: "AI unavailable",
            response: "I'm having trouble right now. Please contact us on WhatsApp: +233500569393",
        });
    }
});
