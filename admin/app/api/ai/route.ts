import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/** Pull the first text block out of a Claude response safely */
function extractText(content: Anthropic.Messages.ContentBlock[]): string {
    const block = content.find((b): b is Anthropic.Messages.TextBlock => b.type === "text");
    return block?.text ?? "";
}

// Verify Firebase ID token using Google's Identity Toolkit REST API.
// This requires no firebase-admin SDK — just the web API key.
async function verifyFirebaseToken(idToken: string): Promise<boolean> {
    if (!idToken) return false;
    try {
        const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
        const res = await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idToken }),
            }
        );
        if (!res.ok) return false;
        const data = await res.json();
        return Array.isArray(data.users) && data.users.length > 0;
    } catch {
        return false;
    }
}

// Sanitise free-text to guard against prompt injection
function sanitize(val: unknown, maxLen = 200): string {
    if (typeof val !== "string") return "";
    return val.replace(/[<>]/g, "").slice(0, maxLen).trim();
}

export async function POST(req: NextRequest) {
    // ── Auth check ────────────────────────────────────────────────────────────
    const authHeader = req.headers.get("authorization") || "";
    const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

    if (!idToken || !(await verifyFirebaseToken(idToken))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ── Parse + validate body ─────────────────────────────────────────────────
    let body: { action?: string; data?: Record<string, unknown> };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const { action, data } = body;
    if (!action || typeof action !== "string") {
        return NextResponse.json({ error: "action required" }, { status: 400 });
    }

    try {
        if (action === "describe") {
            const name = sanitize(data?.name);
            const brand = sanitize(data?.brand);
            const category = sanitize(data?.category);
            const price = Number(data?.price) || 0;

            if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });

            const msg = await client.messages.create({
                model: "claude-haiku-4-5-20251001",
                max_tokens: 400,
                messages: [{
                    role: "user",
                    content: `Write a compelling product description for an e-commerce listing. Product: "${name}" by ${brand}, category: ${category}, price: GH₵${price}. Write 2-3 sentences highlighting key features and benefits. Be persuasive but factual. No markdown, plain text only.`,
                }],
            });
            return NextResponse.json({ result: extractText(msg.content) });
        }

        if (action === "insights") {
            const stats = data?.stats as Record<string, number> | undefined;
            if (!stats) return NextResponse.json({ error: "stats required" }, { status: 400 });

            const msg = await client.messages.create({
                model: "claude-haiku-4-5-20251001",
                max_tokens: 600,
                messages: [{
                    role: "user",
                    content: `You are a business analyst for DWENS Shop, a Ghanaian electronics store. Analyze this data and give 3-4 concise actionable insights:

Revenue: GH₵${Number(stats.totalRevenue || 0).toFixed(2)}
Orders: ${Number(stats.totalOrders || 0)}
Products: ${Number(stats.totalProducts || 0)}
Users: ${Number(stats.totalUsers || 0)}

Give bullet-point insights about performance, opportunities, and recommendations.`,
                }],
            });
            return NextResponse.json({ result: extractText(msg.content) });
        }

        if (action === "inventory") {
            const inv = data as { lowStock?: number; outOfStock?: number; preOrder?: number; inStock?: number } | undefined;
            if (!inv) return NextResponse.json({ error: "inventory data required" }, { status: 400 });

            const msg = await client.messages.create({
                model: "claude-haiku-4-5-20251001",
                max_tokens: 400,
                messages: [{
                    role: "user",
                    content: `Analyze this inventory for DWENS Shop and give brief recommendations:
- In Stock: ${Number(inv.inStock || 0)}
- Low Stock (≤5): ${Number(inv.lowStock || 0)}
- Out of Stock: ${Number(inv.outOfStock || 0)}
- Pre-Order: ${Number(inv.preOrder || 0)}

Give 2-3 bullets on what to prioritise for restocking.`,
                }],
            });
            return NextResponse.json({ result: extractText(msg.content) });
        }

        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    } catch (error) {
        console.error("AI API error:", error);
        return NextResponse.json({ error: "AI service unavailable. Please try again later." }, { status: 500 });
    }
}
