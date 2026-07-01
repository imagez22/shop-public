"use client";

import { useState } from "react";
import { Sparkles, RefreshCw, TrendingUp } from "lucide-react";
import { auth } from "@/lib/firebase";

interface AIInsightsProps {
    stats: { totalRevenue: number; totalOrders: number; totalProducts: number; totalUsers: number };
    type?: "dashboard" | "inventory";
    inventoryData?: { inStock: number; lowStock: number; outOfStock: number; preOrder: number };
}

async function getIdToken(): Promise<string | null> {
    try {
        return (await auth.currentUser?.getIdToken()) ?? null;
    } catch {
        return null;
    }
}

export function AIInsights({ stats, type = "dashboard", inventoryData }: AIInsightsProps) {
    const [insights, setInsights] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [generated, setGenerated] = useState(false);

    const getInsights = async () => {
        setLoading(true);
        try {
            const token = await getIdToken();
            if (!token) { setInsights("Please sign in to use AI features."); setGenerated(true); return; }

            const body = type === "inventory"
                ? { action: "inventory", data: inventoryData }
                : { action: "insights", data: { stats, topProducts: [], recentOrders: [] } };

            const res = await fetch("/api/ai", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify(body),
            });
            const data = await res.json();
            setInsights(data.result || "Could not generate insights.");
            setGenerated(true);
        } catch {
            setInsights("Failed to connect to AI. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const lines = insights.split('\n').filter(l => l.trim());

    return (
        <div className="rounded-xl border bg-white shadow-sm dark:bg-zinc-900 dark:border-zinc-800 p-5">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-900/30">
                        <Sparkles className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                    </div>
                    <div>
                        <p className="font-semibold text-zinc-900 dark:text-white text-sm">
                            {type === "inventory" ? "AI Inventory Analysis" : "AI Business Insights"}
                        </p>
                        <p className="text-xs text-zinc-500">Powered by Claude</p>
                    </div>
                </div>
                <button
                    onClick={getInsights}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-700 disabled:opacity-60 transition-colors"
                >
                    {loading ? <RefreshCw className="h-3 w-3 animate-spin" /> : <TrendingUp className="h-3 w-3" />}
                    {loading ? "Analyzing..." : generated ? "Refresh" : "Get Insights"}
                </button>
            </div>

            {!generated && !loading && (
                <p className="text-sm text-zinc-400 text-center py-4">
                    Click &quot;Get Insights&quot; to analyze your store data with AI
                </p>
            )}

            {generated && insights && (
                <div className="space-y-2">
                    {lines.map((line, i) => (
                        <div key={i} className="flex gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                            <span className="text-violet-500 mt-0.5 shrink-0">•</span>
                            <span>{line.replace(/^[•\-*]\s*/, '')}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
