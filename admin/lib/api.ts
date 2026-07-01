import { db } from "./firebase";
import {
    collection,
    getDocs,
    getDoc,
    doc,
    query,
    where,
    addDoc,
    updateDoc,
    deleteDoc,
    orderBy,
    limit,
    getCountFromServer,
    getAggregateFromServer,
    sum,
    count,
    arrayUnion,
} from "firebase/firestore";

// ── Date helpers ─────────────────────────────────────────────────────────────
export const parseDate = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val.toDate === "function") return val.toDate();
    if (typeof val.seconds === "number") return new Date(val.seconds * 1000);
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
};

export const formatDate = (val: any, opts?: Intl.DateTimeFormatOptions): string => {
    const d = parseDate(val);
    if (!d) return "—";
    return d.toLocaleDateString("en-GH", opts ?? { day: "numeric", month: "short", year: "numeric" });
};

// ── Search token helpers ──────────────────────────────────────────────────────
function tokenize(text: string | undefined): string[] {
    return String(text ?? "")
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length > 1);
}

function buildSearchTokens(p: Partial<{ name: string; brand: string; category: string; subCategory: string }>): string[] {
    return Array.from(new Set([
        ...tokenize(p.name),
        ...tokenize(p.brand),
        ...tokenize(p.category),
        ...tokenize((p as any).subCategory),
    ])).slice(0, 40);
}

export const CATEGORIES = [
    { id: "1", name: "Electronics", subCategories: [
        { id: "1-1", name: "Smartphones" },
        { id: "1-2", name: "Laptops" },
        { id: "1-3", name: "Audio" },
        { id: "1-4", name: "Accessories" },
    ]},
    { id: "2", name: "Fashion", subCategories: [
        { id: "2-1", name: "Men" },
        { id: "2-2", name: "Women" },
        { id: "2-3", name: "Kids" },
        { id: "2-4", name: "Accessories" },
        { id: "2-5", name: "Shoes" },
    ]},
    { id: "3", name: "Home", subCategories: [
        { id: "3-1", name: "Kitchen" },
        { id: "3-2", name: "Furniture" },
        { id: "3-3", name: "Decor" },
        { id: "3-4", name: "Bedding" },
    ]},
    { id: "4", name: "Books", subCategories: [
        { id: "4-1", name: "Fiction" },
        { id: "4-2", name: "Non-Fiction" },
        { id: "4-3", name: "Sci-Fi" },
        { id: "4-4", name: "Biography" },
    ]},
    { id: "5", name: "Health & Beauty", subCategories: [
        { id: "5-1", name: "Skincare" },
        { id: "5-2", name: "Makeup" },
        { id: "5-3", name: "Haircare" },
        { id: "5-4", name: "Fragrance" },
    ]},
];

export const getCategoryName = (categoryId?: string) =>
    CATEGORIES.find(c => c.id === categoryId)?.name ?? categoryId ?? "—";

export const getSubCategoryName = (categoryId?: string, subCategoryId?: string) =>
    CATEGORIES.find(c => c.id === categoryId)?.subCategories.find(s => s.id === subCategoryId)?.name ?? subCategoryId ?? "—";

// Types (simplified for admin)
export interface Product {
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    description: string;
    images: string[];
    categoryId: string;
    subCategoryId?: string;
    brand: string;
    rating: number;
    ratingCount: number;
    stockQuantity: number;
    inStock: boolean;
    isDeal: boolean;
    isBestseller?: boolean;
    createdAt?: string;
}

export interface PreOrder {
    id: string;
    userId: string;
    firebaseUserId: string;
    productId: string;
    productName: string;
    productPrice: number;
    status: 'pending' | 'notified' | 'fulfilled' | 'cancelled';
    createdAt: any;
    notifiedAt?: any;
}

export type HirePurchaseStatus = 'pending' | 'approved' | 'rejected' | 'active' | 'completed' | 'defaulted';

export interface HirePurchaseApplication {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    productId: string;
    productName: string;
    productPrice: number;
    plan: 1 | 2 | 3;
    installmentAmount: number;
    status: HirePurchaseStatus;
    paidInstallments: number;
    nextPaymentDate?: string;
    createdAt: string;
    approvedAt?: string;
    rejectedAt?: string;
    rejectionReason?: string;
}

export interface Order {
    id: string;
    userId: string;
    firebaseUserId?: string;
    orderNumber?: string;
    items: any[];
    totalAmount: number;
    status: string;
    createdAt: string;
    shippingAddress: any;
}

export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    createdAt: string;
}

export const api = {
    // Stats
    getStats: async () => {
        // All four numbers come from server-side aggregation — zero document payloads
        // transferred regardless of collection size. getAggregateFromServer with
        // sum() and count() replaces the previous full orders scan for revenue.
        const [productsCount, usersCount, ordersAgg] = await Promise.all([
            getCountFromServer(collection(db, "products")),
            getCountFromServer(collection(db, "users")),
            getAggregateFromServer(collection(db, "orders"), {
                totalRevenue: sum("totalAmount"),
                totalOrders: count(),
            }),
        ]);

        return {
            totalRevenue: ordersAgg.data().totalRevenue ?? 0,
            totalOrders: ordersAgg.data().totalOrders,
            totalProducts: productsCount.data().count,
            totalUsers: usersCount.data().count,
        };
    },

    // Products
    getProducts: async () => {
        // orderBy("createdAt") silently excludes docs that lack that field — fall back
        // to an unordered scan if the ordered query returns nothing.
        const ordered = await getDocs(
            query(collection(db, "products"), orderBy("createdAt", "desc"))
        ).catch(() => null);
        if (ordered && ordered.size > 0) {
            return ordered.docs.map((d) => ({ id: d.id, ...d.data() })) as Product[];
        }
        const snapshot = await getDocs(collection(db, "products"));
        return snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Product[];
    },

    createProduct: async (product: Omit<Product, "id">) => {
        const docRef = await addDoc(collection(db, "products"), {
            ...product,
            searchTokens: buildSearchTokens(product),
            createdAt: new Date().toISOString(),
        });
        return { id: docRef.id, ...product };
    },

    updateProduct: async (id: string, data: Partial<Product>) => {
        const docRef = doc(db, "products", id);
        // Re-derive tokens whenever a searchable field changes so the index stays
        // fresh immediately (the onProductWritten Cloud Function also re-syncs
        // this on every write, so this is belt-and-suspenders for instant UX).
        const touchesSearchable = ["name", "brand", "category", "subCategory"].some(
            (key) => key in data
        );
        const payload = touchesSearchable
            ? { ...data, searchTokens: buildSearchTokens(data as Partial<Product>) }
            : data;
        await updateDoc(docRef, payload);
        return { id, ...data };
    },

    deleteProduct: async (id: string) => {
        await deleteDoc(doc(db, "products", id));
    },

    // Orders — capped at 100 most-recent; admin can filter/search if needed
    getOrders: async () => {
        const snapshot = await getDocs(
            query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(100))
        ).catch(() => getDocs(query(collection(db, "orders"), limit(100))));
        return snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        })) as Order[];
    },

    getOrder: async (id: string) => {
        const docRef = doc(db, "orders", id);
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
            return { id: snapshot.id, ...snapshot.data() } as Order;
        }
        return null;
    },

    updateOrderStatus: async (id: string, status: string) => {
        const docRef = doc(db, "orders", id);
        await updateDoc(docRef, {
            status,
            statusHistory: arrayUnion({ status, date: new Date().toISOString() }),
        });
    },

    // Users
    getUsers: async () => {
        const snapshot = await getDocs(collection(db, "users"));
        return snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        })) as User[];
    },

    getUserProfile: async (firebaseUserId: string) => {
        // New format: doc ID = Firebase UID (O(1) lookup)
        const directSnap = await getDoc(doc(db, "users", firebaseUserId));
        if (directSnap.exists()) {
            return { id: directSnap.id, ...directSnap.data() } as User;
        }
        // Legacy fallback: doc ID was auto-incremented
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("firebaseUserId", "==", firebaseUserId));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            return { id: userDoc.id, ...userDoc.data() } as User;
        }
        return null;
    },

    updateUser: async (id: string, data: Partial<User>) => {
        const docRef = doc(db, "users", id);
        await updateDoc(docRef, data);
    },

    deleteUser: async (id: string) => {
        await deleteDoc(doc(db, "users", id));
    },

    // Hire Purchase
    getHirePurchaseApplications: async (statusFilter?: HirePurchaseStatus) => {
        const constraints: any[] = [orderBy('createdAt', 'desc')];
        if (statusFilter) constraints.unshift(where('status', '==', statusFilter));
        const snap = await getDocs(query(collection(db, 'hirePurchaseApplications'), ...constraints));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as HirePurchaseApplication));
    },

    approveHirePurchase: async (id: string) => {
        await updateDoc(doc(db, 'hirePurchaseApplications', id), {
            status: 'approved',
            approvedAt: new Date().toISOString(),
        });
    },

    rejectHirePurchase: async (id: string, reason: string) => {
        await updateDoc(doc(db, 'hirePurchaseApplications', id), {
            status: 'rejected',
            rejectedAt: new Date().toISOString(),
            rejectionReason: reason,
        });
    },

    // Pre-Orders
    getPreOrders: async (statusFilter?: string) => {
        const constraints: any[] = [orderBy('createdAt', 'desc')];
        if (statusFilter && statusFilter !== 'all') constraints.unshift(where('status', '==', statusFilter));
        const snap = await getDocs(query(collection(db, 'preorders'), ...constraints));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as PreOrder));
    },

    updatePreOrderStatus: async (id: string, status: string) => {
        await updateDoc(doc(db, 'preorders', id), { status, updatedAt: new Date().toISOString() });
    },

    // Monthly Revenue
    getMonthlyRevenue: async () => {
        const ordersSnap = await getDocs(
            query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(500))
        ).catch(() => getDocs(query(collection(db, "orders"), limit(500))));
        const currentYear = new Date().getFullYear();

        const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        // Use a flat numeric array for O(1) index writes during aggregation;
        // map to chart shape in one final pass — avoids building intermediate objects.
        const totals = new Array<number>(12).fill(0);

        ordersSnap.docs.forEach((doc) => {
            const { createdAt, totalAmount } = doc.data();
            if (!createdAt) return;
            const d = parseDate(createdAt);
            if (d && d.getFullYear() === currentYear) {
                totals[d!.getMonth()] += totalAmount || 0;
            }
        });

        return MONTH_NAMES.map((name, i) => ({ name, total: totals[i] }));
    },
};
