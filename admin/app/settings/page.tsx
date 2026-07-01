"use client";

import { useEffect, useState } from "react";
import { Save, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const SETTINGS_DOC = "settings/store";

interface StoreSettings {
    storeName: string;
    currency: string;
    timezone: string;
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    deliveryNote: string;
    freeShipping: boolean;
    maintenanceMode: boolean;
}

const DEFAULTS: StoreSettings = {
    storeName: "DWENS Shop",
    currency: "GHS (GH₵)",
    timezone: "Africa/Accra",
    email: "support@dwens.shop",
    phone: "+233500569393",
    whatsapp: "+233500569393",
    address: "Accra, Ghana",
    deliveryNote: "Free delivery across Ghana. Pre-orders ship in ~60 days.",
    freeShipping: true,
    maintenanceMode: false,
};

export default function SettingsPage() {
    const [settings, setSettings] = useState<StoreSettings>(DEFAULTS);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const snap = await getDoc(doc(db, "settings", "store"));
                if (snap.exists()) {
                    setSettings({ ...DEFAULTS, ...snap.data() as StoreSettings });
                }
            } catch (e) {
                console.error("Failed to load settings", e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const showToast = (type: "success" | "error", msg: string) => {
        setToast({ type, msg });
        setTimeout(() => setToast(null), 3000);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await setDoc(doc(db, "settings", "store"), settings);
            showToast("success", "Settings saved successfully!");
        } catch (e) {
            console.error("Failed to save settings", e);
            showToast("error", "Failed to save. Check Firestore permissions.");
        } finally {
            setSaving(false);
        }
    };

    const set = (key: keyof StoreSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setSettings(s => ({ ...s, [key]: e.target.value }));

    const inputClass = "w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-zinc-50";
    const labelClass = "block text-sm font-medium text-zinc-900 dark:text-white mb-1";

    if (loading) {
        return (
            <div className="flex items-center gap-3 p-8 text-zinc-500">
                <Loader2 className="h-5 w-5 animate-spin" />
                Loading settings...
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Toast */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 flex items-center gap-2 rounded-xl px-4 py-3 shadow-lg text-sm font-medium text-white transition-all ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
                    {toast.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                    {toast.msg}
                </div>
            )}

            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Settings</h2>
                    <p className="text-sm text-zinc-500 mt-1">Changes are saved to Firestore and apply to the live store.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
                >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* General Settings */}
                <div className="space-y-6">
                    <div className="rounded-xl border bg-white p-6 shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
                        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-1">General Settings</h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-5">Core store configuration.</p>
                        <div className="space-y-4">
                            <div>
                                <label className={labelClass}>Store Name</label>
                                <input type="text" value={settings.storeName} onChange={set("storeName")} className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>Currency</label>
                                <select value={settings.currency} onChange={set("currency")} className={inputClass}>
                                    <option>GHS (GH₵)</option>
                                    <option>USD ($)</option>
                                    <option>EUR (€)</option>
                                    <option>GBP (£)</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Timezone</label>
                                <select value={settings.timezone} onChange={set("timezone")} className={inputClass}>
                                    <option value="Africa/Accra">Africa/Accra (GMT+0)</option>
                                    <option value="Africa/Lagos">Africa/Lagos (GMT+1)</option>
                                    <option value="UTC">UTC</option>
                                    <option value="America/New_York">America/New_York (EST)</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Delivery Note</label>
                                <textarea
                                    rows={2}
                                    value={settings.deliveryNote}
                                    onChange={set("deliveryNote")}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Toggles */}
                    <div className="rounded-xl border bg-white p-6 shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
                        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-1">Store Controls</h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-5">Toggle store features on/off.</p>
                        <div className="space-y-4">
                            {[
                                { key: "freeShipping" as const, label: "Free Shipping", desc: "Offer free shipping on all orders" },
                                { key: "maintenanceMode" as const, label: "Maintenance Mode", desc: "Take the shop offline temporarily" },
                            ].map(({ key, label, desc }) => (
                                <div key={key} className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-zinc-900 dark:text-white">{label}</p>
                                        <p className="text-xs text-zinc-500">{desc}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSettings(s => ({ ...s, [key]: !s[key] }))}
                                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${settings[key] ? "bg-zinc-900 dark:bg-zinc-50" : "bg-zinc-200 dark:bg-zinc-700"}`}
                                    >
                                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${settings[key] ? "translate-x-5" : "translate-x-0"}`} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Contact */}
                <div className="space-y-6">
                    <div className="rounded-xl border bg-white p-6 shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
                        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-1">Contact Information</h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-5">Public-facing contact details.</p>
                        <div className="space-y-4">
                            <div>
                                <label className={labelClass}>Support Email</label>
                                <input type="email" value={settings.email} onChange={set("email")} className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>Phone Number</label>
                                <input type="tel" value={settings.phone} onChange={set("phone")} className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>WhatsApp Number</label>
                                <input type="tel" value={settings.whatsapp} onChange={set("whatsapp")} className={inputClass} placeholder="+233500569393" />
                            </div>
                            <div>
                                <label className={labelClass}>Store Address</label>
                                <textarea
                                    rows={3}
                                    value={settings.address}
                                    onChange={set("address")}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Info card */}
                    <div className="rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800 p-4">
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-300">About these settings</p>
                        <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
                            Settings are stored in Firestore under <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">settings/store</code>. Your shop can read them at runtime. After saving, changes take effect on the next page load.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
