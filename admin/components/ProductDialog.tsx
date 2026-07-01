"use client";

import { useState, useEffect, useRef } from "react";
import { X, Sparkles, RefreshCw, Upload } from "lucide-react";
import { Product, CATEGORIES } from "@/lib/api";
import { auth, storage } from "@/lib/firebase";
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from "firebase/storage";


interface ProductDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (product: Omit<Product, "id"> | Product) => Promise<void>;
    product?: Product | null;
}

export default function ProductDialog({ isOpen, onClose, onSave, product }: ProductDialogProps) {
    const [formData, setFormData] = useState({
        name: "",
        price: "",
        description: "",
        imagesRaw: "",
        categoryId: "1",
        subCategoryId: "1-2",
        brand: "",
        rating: "0",
        ratingCount: "0",
        stockQuantity: "10",
        isDeal: false,
        isBestseller: false,
        sizesRaw: "",     // comma-separated: "XS, S, M, L, XL"
        colorsRaw: "",    // comma-separated: "Black, White, #FF0000"
        variantsRaw: "",  // label:price pairs: "8GB:120, 16GB:220, 32GB:400"
    });
    const [loading, setLoading] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<number | null>(null);
    const [error, setError] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) { setError("Please select an image file"); return; }
        if (file.size > 5 * 1024 * 1024) { setError("Image must be under 5 MB"); return; }

        setError("");
        setUploadProgress(0);
        try {
            const path = `products/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
            const fileRef = storageRef(storage, path);
            const task = uploadBytesResumable(fileRef, file);
            await new Promise<void>((resolve, reject) => {
                task.on("state_changed", snap => setUploadProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)), reject, resolve);
            });
            const url = await getDownloadURL(fileRef);
            const existing = formData.imagesRaw ? formData.imagesRaw.split(",").map(s => s.trim()).filter(Boolean) : [];
            setFormData(f => ({ ...f, imagesRaw: [url, ...existing.filter(u => u !== url)].join(", ") }));
        } catch {
            setError("Image upload failed. Please try again.");
        } finally {
            setUploadProgress(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const generateDescription = async () => {
        if (!formData.name) { setError("Enter a product name first"); return; }
        setAiLoading(true);
        try {
            const token = await auth.currentUser?.getIdToken();
            if (!token) { setError("Sign in required."); return; }
            const res = await fetch("/api/ai", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ action: "describe", data: { name: formData.name, brand: formData.brand, categoryId: formData.categoryId, price: formData.price } }),
            });
            const data = await res.json();
            if (data.result) setFormData(f => ({ ...f, description: data.result }));
            else setError("AI description failed.");
        } catch {
            setError("AI description failed.");
        } finally {
            setAiLoading(false);
        }
    };

    useEffect(() => {
        if (product) {
            const p = product as any;
            setFormData({
                name: product.name || "",
                price: product.price?.toString() || "",
                description: product.description || "",
                imagesRaw: product.images?.join(", ") || "",
                categoryId: product.categoryId || "1",
                subCategoryId: product.subCategoryId || "",
                brand: product.brand || "",
                rating: product.rating?.toString() || "0",
                ratingCount: product.ratingCount?.toString() || "0",
                stockQuantity: product.stockQuantity?.toString() || "",
                isDeal: product.isDeal || false,
                isBestseller: product.isBestseller || false,
                sizesRaw: (p.sizes || []).join(", "),
                colorsRaw: (p.colors || []).join(", "),
                variantsRaw: (p.variants || []).map((v: any) => `${v.label}:${v.price}`).join(", "),
            });
        } else {
            setFormData({ name: "", price: "", description: "", imagesRaw: "", categoryId: "1", subCategoryId: "1-2", brand: "", rating: "0", ratingCount: "0", stockQuantity: "10", isDeal: false, isBestseller: false, sizesRaw: "", colorsRaw: "", variantsRaw: "" });
        }
        setError("");
    }, [product, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (!formData.name || !formData.price || !formData.stockQuantity) {
            setError("Name, price and stock are required.");
            return;
        }
        setLoading(true);
        try {
            const images = formData.imagesRaw.split(",").map(s => s.trim()).filter(Boolean);
            const sizes = formData.sizesRaw.split(",").map(s => s.trim()).filter(Boolean);
            const colors = formData.colorsRaw.split(",").map(s => s.trim()).filter(Boolean);
            const variants = formData.variantsRaw.split(",").map(s => s.trim()).filter(Boolean).map(v => {
                const [label, priceStr] = v.split(":").map(p => p.trim());
                return { label, price: parseFloat(priceStr) || 0 };
            }).filter(v => v.label && v.price > 0);

            const productData: any = {
                name: formData.name,
                price: parseFloat(formData.price),
                originalPrice: parseFloat(formData.price),
                description: formData.description,
                images,
                categoryId: formData.categoryId,
                subCategoryId: formData.subCategoryId || undefined,
                brand: formData.brand,
                rating: parseFloat(formData.rating) || 0,
                ratingCount: parseInt(formData.ratingCount) || 0,
                stockQuantity: parseInt(formData.stockQuantity) || 0,
                inStock: parseInt(formData.stockQuantity) > 0,
                isDeal: formData.isDeal,
                isBestseller: formData.isBestseller,
                ...(sizes.length ? { sizes } : {}),
                ...(colors.length ? { colors } : {}),
                ...(variants.length ? { variants } : {}),
            };
            if (product) productData.id = product.id;
            await onSave(productData);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to save product");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const previewImage = formData.imagesRaw.split(",")[0]?.trim();

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-zinc-900 rounded-xl shadow-xl">
                <div className="sticky top-0 flex items-center justify-between border-b bg-white dark:bg-zinc-900 dark:border-zinc-800 p-6">
                    <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
                        {product ? "Edit Product" : "Add Product"}
                    </h2>
                    <button onClick={onClose} className="rounded-lg p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                        <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">{error}</div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Product Name *</label>
                            <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Price (GH₵) *</label>
                            <input type="number" step="0.01" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })}
                                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Stock Count *</label>
                            <input type="number" required value={formData.stockQuantity} onChange={e => setFormData({ ...formData, stockQuantity: e.target.value })}
                                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Category *</label>
                            <select value={formData.categoryId} onChange={e => {
                                const cat = CATEGORIES.find(c => c.id === e.target.value);
                                setFormData({ ...formData, categoryId: e.target.value, subCategoryId: cat?.subCategories[0]?.id || "" });
                            }} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50">
                                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Subcategory</label>
                            <select value={formData.subCategoryId} onChange={e => setFormData({ ...formData, subCategoryId: e.target.value })}
                                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50">
                                <option value="">— None —</option>
                                {CATEGORIES.find(c => c.id === formData.categoryId)?.subCategories.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Brand</label>
                            <input type="text" value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })}
                                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50" />
                        </div>

                        <div className="col-span-2">
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Description</label>
                                <button type="button" onClick={generateDescription} disabled={aiLoading}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1 text-xs font-medium text-white hover:bg-violet-700 disabled:opacity-60 transition-colors">
                                    {aiLoading ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                                    {aiLoading ? "Generating..." : "AI Generate"}
                                </button>
                            </div>
                            <textarea rows={3} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50"
                                placeholder="Enter description or click AI Generate..." />
                        </div>

                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Images</label>
                            <div className="flex items-center gap-3 mb-3">
                                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploadProgress !== null}
                                    className="inline-flex items-center gap-2 rounded-lg border-2 border-dashed border-zinc-300 dark:border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:border-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 disabled:opacity-50 transition-colors">
                                    <Upload className="h-4 w-4" />
                                    {uploadProgress !== null ? `Uploading ${uploadProgress}%…` : "Upload from device"}
                                </button>
                                <span className="text-xs text-zinc-400">or paste URL(s) below · max 5 MB</span>
                            </div>
                            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                            {uploadProgress !== null && (
                                <div className="mb-2 h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800">
                                    <div className="h-1.5 rounded-full bg-violet-600 transition-all" style={{ width: `${uploadProgress}%` }} />
                                </div>
                            )}
                            {previewImage && (
                                <div className="mb-2 flex items-center gap-3">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={previewImage} alt="preview" className="h-16 w-16 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800"
                                        onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                                    <span className="text-xs text-zinc-500 break-all">{previewImage}</span>
                                </div>
                            )}
                            <input type="text" value={formData.imagesRaw} onChange={e => setFormData({ ...formData, imagesRaw: e.target.value })}
                                placeholder="https://… (comma-separate multiple URLs)"
                                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50" />
                        </div>

                        <div className="col-span-2 border-t dark:border-zinc-800 pt-4">
                            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">Variants & Options</p>
                            <div className="grid grid-cols-1 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                                        Storage / Memory Variants <span className="text-zinc-400 font-normal">(label:price, comma-separated)</span>
                                    </label>
                                    <input type="text" value={formData.variantsRaw}
                                        onChange={e => setFormData({ ...formData, variantsRaw: e.target.value })}
                                        placeholder="e.g. 8GB:120, 16GB:220, 256GB SSD:450"
                                        className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50" />
                                    <p className="text-xs text-zinc-400 mt-1">Use for phones (RAM/ROM), SSDs, USB drives, SD cards — each option has its own price</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                                        Sizes <span className="text-zinc-400 font-normal">(comma-separated, no price change)</span>
                                    </label>
                                    <input type="text" value={formData.sizesRaw}
                                        onChange={e => setFormData({ ...formData, sizesRaw: e.target.value })}
                                        placeholder="e.g. XS, S, M, L, XL, XXL  or  38, 39, 40, 41, 42"
                                        className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50" />
                                    <p className="text-xs text-zinc-400 mt-1">Use for clothing, shoes, accessories</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                                        Colors <span className="text-zinc-400 font-normal">(names or hex, comma-separated)</span>
                                    </label>
                                    <input type="text" value={formData.colorsRaw}
                                        onChange={e => setFormData({ ...formData, colorsRaw: e.target.value })}
                                        placeholder="e.g. Black, White, Red  or  #000000, #FFFFFF, #FF0000"
                                        className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-50" />
                                </div>
                            </div>
                        </div>

                        <div className="col-span-2 flex items-center gap-4 flex-wrap">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={formData.isDeal} onChange={e => setFormData({ ...formData, isDeal: e.target.checked })}
                                    className="rounded border-zinc-300 dark:border-zinc-700" />
                                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Is Deal</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={formData.isBestseller} onChange={e => setFormData({ ...formData, isBestseller: e.target.checked })}
                                    className="rounded border-zinc-300 dark:border-zinc-700" />
                                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Bestseller</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t dark:border-zinc-800">
                        <button type="button" onClick={onClose} disabled={loading}
                            className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading}
                            className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-50 text-sm font-medium text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50">
                            {loading ? "Saving..." : product ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
