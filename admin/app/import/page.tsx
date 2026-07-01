"use client";

import { useEffect, useState, useCallback } from "react";
import { RefreshCw, Upload, Check, X, Search } from "lucide-react";
import { api, CATEGORIES, Product } from "@/lib/api";
import Image from "next/image";

const CLOUD = "https://res.cloudinary.com/dra1dqapd/image/upload/f_auto,q_auto,w_300";

function imgUrl(publicId: string) {
    return `${CLOUD}/${publicId}`;
}

function cleanName(publicId: string): string {
    let name = publicId.replace(/_[a-z0-9]{6,7}$/, "");   // strip Cloudinary suffix
    name = name.replace(/_?\d+$/, "");                      // strip trailing number
    name = name.replace(/_/g, " ");                         // underscores → spaces
    return name.replace(/\b\w/g, (c) => c.toUpperCase()).trim();
}

interface CardState {
    publicId: string;
    url: string;
    name: string;
    price: string;
    categoryId: string;
    subCategoryId: string;
    selected: boolean;
    status: "idle" | "importing" | "done" | "error";
    alreadyImported: boolean;
}

export default function ImportPage() {
    const [cards, setCards] = useState<CardState[]>([]);
    const [loading, setLoading] = useState(true);
    const [importing, setImporting] = useState(false);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"all" | "new" | "done">("new");
    const [progress, setProgress] = useState({ done: 0, total: 0 });

    const fetchImages = useCallback(async () => {
        setLoading(true);
        try {
            const [cloudRes, products] = await Promise.all([
                fetch("/api/cloudinary").then((r) => r.json()),
                api.getProducts(),
            ]);

            const importedUrls = new Set(
                products.flatMap((p: Product) => p.images ?? [])
                    .map((url: string) => {
                        const match = url.match(/upload\/[^/]+\/(.+)$/);
                        return match ? match[1] : url;
                    })
            );

            const newCards: CardState[] = (cloudRes.resources ?? []).map((r: any) => {
                const alreadyImported = importedUrls.has(r.public_id) ||
                    [...importedUrls].some((u) => u.includes(r.public_id));
                return {
                    publicId: r.public_id,
                    url: imgUrl(r.public_id),
                    name: cleanName(r.public_id),
                    price: "",
                    categoryId: "1",
                    subCategoryId: "1-2",
                    selected: !alreadyImported,
                    status: alreadyImported ? "done" : "idle",
                    alreadyImported,
                };
            });

            setCards(newCards);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchImages(); }, [fetchImages]);

    const update = (publicId: string, patch: Partial<CardState>) =>
        setCards((prev) => prev.map((c) => c.publicId === publicId ? { ...c, ...patch } : c));

    const handleImport = async () => {
        const toImport = cards.filter((c) => c.selected && c.status === "idle" && c.name && c.price);
        if (!toImport.length) return;
        setImporting(true);
        setProgress({ done: 0, total: toImport.length });

        for (const card of toImport) {
            update(card.publicId, { status: "importing" });
            try {
                const subCat = CATEGORIES.find(c => c.id === card.categoryId)
                    ?.subCategories.find(s => s.id === card.subCategoryId);
                await api.createProduct({
                    name: card.name,
                    price: parseFloat(card.price),
                    originalPrice: parseFloat(card.price),
                    description: "",
                    images: [`https://res.cloudinary.com/dra1dqapd/image/upload/f_auto,q_auto/${card.publicId}`],
                    categoryId: card.categoryId,
                    subCategoryId: subCat ? card.subCategoryId : undefined,
                    brand: "",
                    rating: 0,
                    ratingCount: 0,
                    stockQuantity: 10,
                    inStock: true,
                    isDeal: false,
                    isBestseller: false,
                });
                update(card.publicId, { status: "done", alreadyImported: true });
            } catch {
                update(card.publicId, { status: "error" });
            }
            setProgress((p) => ({ ...p, done: p.done + 1 }));
        }
        setImporting(false);
    };

    const filteredCards = cards.filter((c) => {
        if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
        if (filter === "new") return c.status === "idle";
        if (filter === "done") return c.status === "done";
        return true;
    });

    const selectedCount = cards.filter((c) => c.selected && c.status === "idle").length;
    const readyCount = cards.filter((c) => c.selected && c.status === "idle" && c.name && c.price).length;

    const selectAll = () => setCards((prev) => prev.map((c) =>
        filteredCards.find((f) => f.publicId === c.publicId) && c.status === "idle"
            ? { ...c, selected: true } : c
    ));
    const deselectAll = () => setCards((prev) => prev.map((c) =>
        filteredCards.find((f) => f.publicId === c.publicId) ? { ...c, selected: false } : c
    ));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                        Import from Cloudinary
                    </h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                        {cards.filter(c => c.status === "idle").length} new · {cards.filter(c => c.alreadyImported).length} already imported · {cards.length} total
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchImages}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                        Refresh
                    </button>
                    <button
                        onClick={handleImport}
                        disabled={importing || readyCount === 0}
                        className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 dark:bg-zinc-50 px-4 py-2 text-sm font-medium text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-40"
                    >
                        <Upload className="h-4 w-4" />
                        {importing ? `Importing ${progress.done}/${progress.total}…` : `Import ${readyCount} Products`}
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3 flex-wrap">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search images…"
                        className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-2 pl-9 pr-4 text-sm outline-none"
                    />
                </div>
                <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden text-sm font-medium">
                    {(["new", "all", "done"] as const).map((f) => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-4 py-2 capitalize transition-colors ${filter === f ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900" : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}>
                            {f}
                        </button>
                    ))}
                </div>
                <button onClick={selectAll} className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white">Select all</button>
                <button onClick={deselectAll} className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white">Deselect all</button>
                {selectedCount > 0 && (
                    <span className="text-sm text-zinc-500">{selectedCount} selected</span>
                )}
            </div>

            {/* Grid */}
            {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 animate-pulse h-80" />
                    ))}
                </div>
            ) : filteredCards.length === 0 ? (
                <div className="py-24 text-center text-zinc-500">No images found.</div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredCards.map((card) => {
                        const subCats = CATEGORIES.find(c => c.id === card.categoryId)?.subCategories ?? [];
                        const isDone = card.status === "done";
                        const isImporting = card.status === "importing";
                        const isError = card.status === "error";

                        return (
                            <div
                                key={card.publicId}
                                className={`relative rounded-xl border overflow-hidden transition-all ${
                                    card.selected && !isDone
                                        ? "border-zinc-900 dark:border-zinc-300 shadow-md"
                                        : "border-zinc-200 dark:border-zinc-800"
                                } ${isDone ? "opacity-60" : ""} bg-white dark:bg-zinc-900`}
                            >
                                {/* Status badge */}
                                {isDone && (
                                    <div className="absolute top-2 right-2 z-10 flex items-center gap-1 rounded-full bg-green-500 px-2 py-0.5 text-xs font-medium text-white">
                                        <Check className="h-3 w-3" /> Imported
                                    </div>
                                )}
                                {isImporting && (
                                    <div className="absolute top-2 right-2 z-10 flex items-center gap-1 rounded-full bg-blue-500 px-2 py-0.5 text-xs font-medium text-white">
                                        <RefreshCw className="h-3 w-3 animate-spin" /> Saving…
                                    </div>
                                )}
                                {isError && (
                                    <div className="absolute top-2 right-2 z-10 flex items-center gap-1 rounded-full bg-red-500 px-2 py-0.5 text-xs font-medium text-white">
                                        <X className="h-3 w-3" /> Error
                                    </div>
                                )}

                                {/* Checkbox */}
                                {!isDone && (
                                    <button
                                        onClick={() => update(card.publicId, { selected: !card.selected })}
                                        className={`absolute top-2 left-2 z-10 h-5 w-5 rounded border-2 flex items-center justify-center transition-colors ${
                                            card.selected
                                                ? "bg-zinc-900 dark:bg-zinc-50 border-zinc-900 dark:border-zinc-50"
                                                : "bg-white/80 border-zinc-400"
                                        }`}
                                    >
                                        {card.selected && <Check className="h-3 w-3 text-white dark:text-zinc-900" />}
                                    </button>
                                )}

                                {/* Image */}
                                <div className="relative h-40 w-full bg-zinc-100 dark:bg-zinc-800">
                                    <Image
                                        src={card.url}
                                        alt={card.name}
                                        fill
                                        className="object-cover"
                                        unoptimized
                                    />
                                </div>

                                {/* Form */}
                                <div className="p-3 space-y-2">
                                    <input
                                        value={card.name}
                                        onChange={(e) => update(card.publicId, { name: e.target.value })}
                                        disabled={isDone}
                                        placeholder="Product name"
                                        className="w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-xs font-medium outline-none focus:border-zinc-900 dark:focus:border-zinc-400 disabled:opacity-50"
                                    />
                                    <div className="flex items-center gap-1">
                                        <span className="text-xs text-zinc-400 shrink-0">GH₵</span>
                                        <input
                                            type="number"
                                            value={card.price}
                                            onChange={(e) => update(card.publicId, { price: e.target.value })}
                                            disabled={isDone}
                                            placeholder="Price"
                                            className="w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-xs outline-none focus:border-zinc-900 dark:focus:border-zinc-400 disabled:opacity-50"
                                        />
                                    </div>
                                    <select
                                        value={card.categoryId}
                                        onChange={(e) => {
                                            const cat = CATEGORIES.find(c => c.id === e.target.value);
                                            update(card.publicId, { categoryId: e.target.value, subCategoryId: cat?.subCategories[0]?.id ?? "" });
                                        }}
                                        disabled={isDone}
                                        className="w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-xs outline-none focus:border-zinc-900 dark:focus:border-zinc-400 disabled:opacity-50"
                                    >
                                        {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                    <select
                                        value={card.subCategoryId}
                                        onChange={(e) => update(card.publicId, { subCategoryId: e.target.value })}
                                        disabled={isDone}
                                        className="w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-xs outline-none focus:border-zinc-900 dark:focus:border-zinc-400 disabled:opacity-50"
                                    >
                                        {subCats.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
