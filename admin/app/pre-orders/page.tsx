"use client";

import { useEffect, useState } from "react";
import { api, PreOrder } from "@/lib/api";
import { SkeletonBox } from "@/components/Skeleton";
import { BookmarkCheck, Clock, CheckCircle, BellRing, XCircle } from "lucide-react";

const TABS = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Notified", value: "notified" },
    { label: "Fulfilled", value: "fulfilled" },
    { label: "Cancelled", value: "cancelled" },
];

const STATUS_BADGE: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    notified: "bg-blue-100 text-blue-800",
    fulfilled: "bg-green-100 text-green-800",
    cancelled: "bg-zinc-100 text-zinc-500",
};

const STATUS_ICON: Record<string, React.ReactNode> = {
    pending: <Clock className="h-3.5 w-3.5" />,
    notified: <BellRing className="h-3.5 w-3.5" />,
    fulfilled: <CheckCircle className="h-3.5 w-3.5" />,
    cancelled: <XCircle className="h-3.5 w-3.5" />,
};

function parseTs(ts: any): Date | null {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate();
    if (ts.seconds) return new Date(ts.seconds * 1000);
    return new Date(ts);
}

export default function PreOrdersPage() {
    const [orders, setOrders] = useState<PreOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState("pending");
    const [actionId, setActionId] = useState<string | null>(null);

    const load = async () => {
        setLoading(true);
        try {
            const data = await api.getPreOrders(tab);
            setOrders(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [tab]);

    const handleStatus = async (id: string, status: string) => {
        setActionId(id);
        try {
            await api.updatePreOrderStatus(id, status);
            await load();
        } finally {
            setActionId(null);
        }
    };

    const GHS = (n: number) => `GH₵${Number(n).toLocaleString("en-GH", { minimumFractionDigits: 2 })}`;

    const counts = {
        pending: orders.filter(o => o.status === 'pending').length,
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center gap-3">
                <BookmarkCheck className="h-6 w-6 text-zinc-700 dark:text-zinc-300" />
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Pre-Orders</h1>
                {counts.pending > 0 && (
                    <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                        {counts.pending} pending
                    </span>
                )}
            </div>

            {/* Tab bar */}
            <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800">
                {TABS.map(t => (
                    <button
                        key={t.value}
                        onClick={() => setTab(t.value)}
                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                            tab === t.value
                                ? "border-zinc-900 text-zinc-900 dark:border-white dark:text-white"
                                : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                        <tr>
                            <th className="px-4 py-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Product</th>
                            <th className="px-4 py-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Price</th>
                            <th className="px-4 py-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Customer</th>
                            <th className="px-4 py-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Date</th>
                            <th className="px-4 py-3 text-left font-medium text-zinc-500 dark:text-zinc-400">Status</th>
                            <th className="px-4 py-3 text-right font-medium text-zinc-500 dark:text-zinc-400">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {loading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <tr key={i}>
                                    {Array.from({ length: 6 }).map((_, j) => (
                                        <td key={j} className="px-4 py-3">
                                            <SkeletonBox className="h-4 w-full rounded" />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : orders.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-10 text-center text-zinc-400">
                                    No pre-orders found for this status.
                                </td>
                            </tr>
                        ) : (
                            orders.map(order => {
                                const date = parseTs(order.createdAt);
                                const isActing = actionId === order.id;
                                return (
                                    <tr key={order.id} className="bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                                        <td className="px-4 py-3 font-medium text-zinc-900 dark:text-white max-w-[200px]">
                                            <div className="truncate">{order.productName}</div>
                                            <div className="text-xs text-zinc-400 font-mono">{order.productId?.slice(0, 8)}</div>
                                        </td>
                                        <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                                            {GHS(order.productPrice)}
                                        </td>
                                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 text-xs max-w-[180px]">
                                            <div className="truncate">{order.firebaseUserId || order.userId}</div>
                                        </td>
                                        <td className="px-4 py-3 text-zinc-500 whitespace-nowrap text-xs">
                                            {date ? date.toLocaleDateString("en-GH", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[order.status] ?? "bg-zinc-100 text-zinc-600"}`}>
                                                {STATUS_ICON[order.status]}
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                {order.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleStatus(order.id, 'fulfilled')}
                                                        disabled={isActing}
                                                        className="text-xs bg-green-600 text-white px-2.5 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        {isActing ? "..." : "Mark Fulfilled"}
                                                    </button>
                                                )}
                                                {(order.status === 'pending' || order.status === 'notified') && (
                                                    <button
                                                        onClick={() => handleStatus(order.id, 'cancelled')}
                                                        disabled={isActing}
                                                        className="text-xs bg-zinc-100 text-zinc-700 px-2.5 py-1 rounded hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 disabled:opacity-50"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
