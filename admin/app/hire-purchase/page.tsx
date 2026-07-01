"use client";

import { useEffect, useState } from "react";
import { api, HirePurchaseApplication, HirePurchaseStatus } from "@/lib/api";
import { SkeletonBox } from "@/components/Skeleton";
import { CheckCircle, XCircle, Clock, CreditCard } from "lucide-react";

const STATUS_TABS: { label: string; value: HirePurchaseStatus | 'all' }[] = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Active", value: "active" },
    { label: "Completed", value: "completed" },
    { label: "Rejected", value: "rejected" },
];

const STATUS_BADGE: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-blue-100 text-blue-800",
    rejected: "bg-red-100 text-red-800",
    active: "bg-green-100 text-green-800",
    completed: "bg-zinc-100 text-zinc-600",
    defaulted: "bg-red-100 text-red-800",
};

export default function HirePurchasePage() {
    const [applications, setApplications] = useState<HirePurchaseApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<HirePurchaseStatus | 'all'>('pending');
    const [actionId, setActionId] = useState<string | null>(null);
    const [rejectReason, setRejectReason] = useState("");
    const [rejectTarget, setRejectTarget] = useState<string | null>(null);

    const load = async () => {
        setLoading(true);
        try {
            const data = await api.getHirePurchaseApplications(tab === 'all' ? undefined : tab);
            setApplications(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [tab]);

    const handleApprove = async (id: string) => {
        setActionId(id);
        try {
            await api.approveHirePurchase(id);
            await load();
        } finally {
            setActionId(null);
        }
    };

    const handleReject = async () => {
        if (!rejectTarget) return;
        setActionId(rejectTarget);
        try {
            await api.rejectHirePurchase(rejectTarget, rejectReason || "Does not meet criteria");
            setRejectTarget(null);
            setRejectReason("");
            await load();
        } finally {
            setActionId(null);
        }
    };

    const GHS = (n: number) => `GH₵${n.toLocaleString("en-GH", { minimumFractionDigits: 2 })}`;

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center gap-3">
                <CreditCard className="h-6 w-6 text-zinc-700 dark:text-zinc-300" />
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Hire Purchase</h1>
            </div>

            {/* Tab bar */}
            <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800">
                {STATUS_TABS.map(t => (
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

            {loading ? (
                <div className="space-y-3 mt-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <SkeletonBox key={i} className="h-20 w-full rounded-lg" />
                    ))}
                </div>
            ) : applications.length === 0 ? (
                <div className="flex flex-col items-center py-16 text-zinc-400">
                    <Clock className="h-10 w-10 mb-3" />
                    <p className="text-sm">No applications in this category</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {applications.map(app => (
                        <div key={app.id} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
                            <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1 flex-1">
                                    <div className="flex items-center gap-3">
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[app.status]}`}>
                                            {app.status.toUpperCase()}
                                        </span>
                                        <span className="text-xs text-zinc-400">
                                            Applied {new Date(app.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="font-semibold text-zinc-900 dark:text-white">{app.productName}</p>
                                    <div className="flex gap-6 text-sm text-zinc-600 dark:text-zinc-400 flex-wrap">
                                        <span>Customer: <strong>{app.userName}</strong></span>
                                        <span>Email: {app.userEmail}</span>
                                        <span>Plan: <strong>{app.plan} months</strong></span>
                                        <span>Monthly: <strong>{GHS(app.installmentAmount)}</strong></span>
                                        <span>Total: <strong>{GHS(app.productPrice)}</strong></span>
                                    </div>
                                    {(app.status === 'active' || app.status === 'completed') && (
                                        <div className="mt-2">
                                            <div className="h-1.5 w-48 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-green-500 rounded-full transition-all"
                                                    style={{ width: `${(app.paidInstallments / app.plan) * 100}%` }}
                                                />
                                            </div>
                                            <p className="text-xs text-zinc-500 mt-1">
                                                {app.paidInstallments}/{app.plan} installments paid
                                                {app.nextPaymentDate && app.status === 'active' && (
                                                    <> · Next: {new Date(app.nextPaymentDate).toLocaleDateString()}</>
                                                )}
                                            </p>
                                        </div>
                                    )}
                                    {app.status === 'rejected' && app.rejectionReason && (
                                        <p className="text-xs text-red-500 mt-1">Reason: {app.rejectionReason}</p>
                                    )}
                                </div>

                                {/* Actions — only for pending */}
                                {app.status === 'pending' && (
                                    <div className="flex gap-2 shrink-0">
                                        <button
                                            onClick={() => handleApprove(app.id)}
                                            disabled={actionId === app.id}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                                        >
                                            <CheckCircle className="h-4 w-4" />
                                            Approve
                                        </button>
                                        <button
                                            onClick={() => setRejectTarget(app.id)}
                                            disabled={actionId === app.id}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50 transition-colors"
                                        >
                                            <XCircle className="h-4 w-4" />
                                            Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Reject reason dialog */}
            {rejectTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 w-full max-w-sm shadow-xl space-y-4">
                        <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Reject Application</h3>
                        <textarea
                            value={rejectReason}
                            onChange={e => setRejectReason(e.target.value)}
                            placeholder="Reason for rejection (optional)"
                            rows={3}
                            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50"
                        />
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => { setRejectTarget(null); setRejectReason(""); }}
                                className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={!!actionId}
                                className="px-4 py-2 rounded-lg bg-red-600 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                Confirm Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
