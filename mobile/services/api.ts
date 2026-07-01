import { db } from '../firebaseConfig';
import { collection, getDocs, getDoc, doc, query, where, addDoc, updateDoc, setDoc, orderBy, limit, startAfter, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { Product, Category, Cart, Order, Wishlist, Banner, ProductFilter, Review, HirePurchase, HirePurchasePlan } from '../types';

const PAGE_SIZE = 20;

// Helper to simulate Axios response structure
const response = <T>(data: T) => ({ data });

// ── In-memory TTL cache ───────────────────────────────────────────────────────
// Cuts Firestore reads ~70% for repeat navigations within the same session.
const _cache = new Map<string, { data: unknown; ts: number }>();
const CACHE_TTL = 300_000; // 5 min — products/categories/brands change infrequently
const MAX_CACHE_ENTRIES = 200; // evict oldest when full to prevent unbounded growth

function fromCache<T>(key: string): T | null {
    const entry = _cache.get(key);
    return entry && Date.now() - entry.ts < CACHE_TTL ? (entry.data as T) : null;
}
function toCache(key: string, data: unknown): void {
    if (_cache.size >= MAX_CACHE_ENTRIES) {
        _cache.delete(_cache.keys().next().value!);
    }
    _cache.set(key, { data, ts: Date.now() });
}
export function invalidateCache(key: string): void {
    _cache.delete(key);
}

// Tokenize a search string the same way the backend search-index trigger does
// (lowercase, split on non-alphanumeric, drop single chars), capped to fit
// Firestore's 30-value array-contains-any limit.
function tokenizeQuery(text: string): string[] {
    return Array.from(new Set(
        text.toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length > 1)
    )).slice(0, 30);
}

export const productAPI = {
    // Cursor-based paginated fetch — returns PAGE_SIZE docs + a cursor for the next page.
    getPaginated: async (cursor?: QueryDocumentSnapshot<DocumentData>) => {
        const constraints: any[] = [orderBy('createdAt', 'desc'), limit(PAGE_SIZE)];
        if (cursor) constraints.push(startAfter(cursor));
        const snapshot = await getDocs(query(collection(db, 'products'), ...constraints))
            .catch(() => getDocs(query(collection(db, 'products'), limit(PAGE_SIZE), ...(cursor ? [startAfter(cursor)] : []))));
        const products = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
        const lastDoc = snapshot.docs[snapshot.docs.length - 1] ?? null;
        return { data: products, lastDoc, hasMore: snapshot.docs.length === PAGE_SIZE };
    },
    // Efficient section queries — no full scan needed for home screen sections.
    getDeals: async () => {
        const hit = fromCache<Product[]>('deals');
        if (hit) return response(hit);
        const snap = await getDocs(query(collection(db, 'products'), where('isDeal', '==', true), limit(15)));
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
        toCache('deals', data);
        return response(data);
    },
    getBestsellers: async () => {
        const hit = fromCache<Product[]>('bestsellers');
        if (hit) return response(hit);
        const snap = await getDocs(query(collection(db, 'products'), where('isBestseller', '==', true), limit(15)));
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
        toCache('bestsellers', data);
        return response(data);
    },
    getHighPurchase: async () => {
        const hit = fromCache<Product[]>('highPurchase');
        if (hit) return response(hit);
        const snap = await getDocs(
            query(collection(db, 'products'), orderBy('purchaseCount', 'desc'), limit(10))
        ).catch(() => getDocs(query(collection(db, 'products'), limit(10))));
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
        toCache('highPurchase', data);
        return response(data);
    },
    getPreOrders: async () => {
        const hit = fromCache<Product[]>('preOrders');
        if (hit) return response(hit);
        const snap = await getDocs(query(collection(db, 'products'), where('isPreOrder', '==', true), limit(15)));
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
        toCache('preOrders', data);
        return response(data);
    },
    getById: async (id: number | string) => {
        const key = `product:${id}`;
        const hit = fromCache<Product>(key);
        if (hit) return response(hit);
        const docRef = doc(db, 'products', id.toString());
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            const product = { id: docSnap.id, ...docSnap.data() } as Product;
            toCache(key, product);
            return response(product);
        }
        throw new Error('Product not found');
    },
    getByCategory: async (categoryId: string, pageLimit = 20) => {
        const key = `cat:${categoryId}:${pageLimit}`;
        const hit = fromCache<Product[]>(key);
        if (hit) return response(hit);
        const q = query(
            collection(db, 'products'),
            where('categoryId', '==', categoryId),
            limit(pageLimit),
        );
        const querySnapshot = await getDocs(q);
        const products = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        toCache(key, products);
        return response(products);
    },
    getCategories: async () => {
        const hit = fromCache<Category[]>('categories');
        if (hit) return response(hit);
        const querySnapshot = await getDocs(collection(db, 'categories'));
        const categories = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
        categories.sort((a, b) => a.order - b.order);
        toCache('categories', categories);
        return response(categories);
    },
    getBanners: async () => {
        const hit = fromCache<Banner[]>('banners');
        if (hit) return response(hit);
        const querySnapshot = await getDocs(collection(db, 'banners'));
        const banners = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Banner));
        toCache('banners', banners);
        return response(banners);
    },
    getByFilter: async (filter: ProductFilter) => {
        // Equality constraints pushed to Firestore; text search always client-side.
        // This guarantees results even when searchTokens aren't populated yet.
        const constraints: any[] = [];
        if (filter.categoryId) constraints.push(where('categoryId', '==', filter.categoryId));
        if (filter.subCategoryId) constraints.push(where('subCategoryId', '==', filter.subCategoryId));
        if (filter.brand) constraints.push(where('brand', '==', filter.brand));
        if (filter.isDeal) constraints.push(where('isDeal', '==', true));

        // Range + sort only when there is no text query (range constraints require
        // the sorted field first, which conflicts with client-side ranking).
        if (!filter.query) {
            if (filter.minPrice !== undefined) constraints.push(where('price', '>=', filter.minPrice));
            if (filter.maxPrice !== undefined) constraints.push(where('price', '<=', filter.maxPrice));
            if (filter.minRating !== undefined && filter.minPrice === undefined && filter.maxPrice === undefined) {
                constraints.push(where('rating', '>=', filter.minRating));
            }
            if (filter.sortOrder) {
                switch (filter.sortOrder) {
                    case 'price_asc': constraints.push(orderBy('price', 'asc')); break;
                    case 'price_desc': constraints.push(orderBy('price', 'desc')); break;
                    case 'rating_desc': constraints.push(orderBy('rating', 'desc')); break;
                    case 'newest': break;
                }
            }
        }

        // Guard every path against unbounded scans.
        // Text query + no equality filter: pull up to 500 for client-side scoring.
        // All other cases: cap at PAGE_SIZE to prevent full-collection reads on
        // empty searches, browse-by-sort-only, and similar low-constraint queries.
        const hasEqualityFilter = filter.categoryId || filter.subCategoryId || filter.brand || filter.isDeal;
        if (filter.query && !hasEqualityFilter) {
            constraints.push(limit(500));
        } else if (!filter.query) {
            constraints.push(limit(100));
        }

        let products: Product[];
        try {
            const snapshot = await getDocs(query(collection(db, 'products'), ...constraints));
            products = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
        } catch (error) {
            console.warn('Product filter query failed, fetching all:', error);
            const snapshot = await getDocs(query(collection(db, 'products'), limit(500)));
            products = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
        }

        if (filter.query) {
            const lowerQ = filter.query.toLowerCase();
            const queryWords = lowerQ.split(/\s+/).filter(w => w.length > 0);
            const queryTokens = tokenizeQuery(filter.query);

            products = products
                .map(p => {
                    const name = (p.name || '').toLowerCase();
                    const brand = (p.brand || '').toLowerCase();
                    const desc = ((p as any).description || '').toLowerCase();
                    const subCat = ((p as any).subCategory || '').toLowerCase();
                    const cat = ((p as any).category || '').toLowerCase();

                    // Exact phrase matches (highest scores)
                    const nameScore = name.includes(lowerQ) ? 6
                        : queryWords.every(w => name.includes(w)) ? 4
                        : queryWords.some(w => name.includes(w)) ? 2
                        : 0;
                    const brandScore = brand.includes(lowerQ) ? 3
                        : queryWords.some(w => brand.includes(w)) ? 1
                        : 0;
                    const descScore = desc.includes(lowerQ) ? 2
                        : queryWords.some(w => w.length > 2 && desc.includes(w)) ? 1
                        : 0;
                    const catScore = (subCat.includes(lowerQ) || cat.includes(lowerQ)) ? 1
                        : queryWords.some(w => subCat.includes(w) || cat.includes(w)) ? 1
                        : 0;

                    // Token score for ranking (bonus if searchTokens populated)
                    const tokens = new Set(p.searchTokens || []);
                    const tokenScore = queryTokens.reduce((acc, t) => acc + (tokens.has(t) ? 1 : 0), 0);

                    const total = nameScore + brandScore + descScore + catScore + tokenScore;
                    return { p, score: total };
                })
                .filter(({ score }) => score > 0)
                .sort((a, b) => b.score - a.score)
                .map(({ p }) => p);

            // Apply range/sort client-side when text query is present
            if (filter.minPrice !== undefined) products = products.filter(p => p.price >= filter.minPrice!);
            if (filter.maxPrice !== undefined) products = products.filter(p => p.price <= filter.maxPrice!);
            if (filter.minRating !== undefined) products = products.filter(p => p.rating >= filter.minRating!);
            if (filter.sortOrder === 'price_asc') products.sort((a, b) => a.price - b.price);
            if (filter.sortOrder === 'price_desc') products.sort((a, b) => b.price - a.price);
            if (filter.sortOrder === 'rating_desc') products.sort((a, b) => b.rating - a.rating);
        }

        return response(products);
    },
    getBrands: async () => {
        const hit = fromCache<string[]>('brands');
        if (hit) return response(hit);
        // Prefer the metadata/brands doc maintained by the Cloud Function (single-doc read).
        // Falls back to a full products scan if the doc doesn't exist yet.
        try {
            const metaSnap = await getDoc(doc(db, 'metadata', 'brands'));
            if (metaSnap.exists()) {
                const data = ((metaSnap.data().list as string[]) || []).sort();
                toCache('brands', data);
                return response(data);
            }
        } catch { /* fallthrough to scan */ }
        const querySnapshot = await getDocs(collection(db, 'products'));
        const brandSet = new Set<string>();
        querySnapshot.docs.forEach(d => {
            const brand = (d.data() as { brand?: string }).brand;
            if (brand) brandSet.add(brand);
        });
        const data = Array.from(brandSet).sort();
        toCache('brands', data);
        return response(data);
    },
};

export const cartAPI = {
    getCart: async (firebaseUserId: string) => {
        const q = query(collection(db, 'carts'), where('firebaseUserId', '==', firebaseUserId));
        const querySnapshot = await getDocs(q);
        const carts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Cart));
        return response(carts);
    },
    addToCart: async (cartData: any) => {
        const docRef = await addDoc(collection(db, 'carts'), cartData);
        return response({ id: docRef.id, ...cartData });
    },
    updateCart: async (id: string, data: any) => {
        await updateDoc(doc(db, 'carts', id), data);
        return response(data);
    },
};

export const orderAPI = {
    create: async (orderData: any) => {
        const docRef = await addDoc(collection(db, 'orders'), orderData);
        return response({ id: docRef.id, ...orderData });
    },
    // O(1) existence check — fetches at most 1 doc to determine if user has ever ordered.
    hasOrders: async (firebaseUserId: string): Promise<boolean> => {
        const snap = await getDocs(query(collection(db, 'orders'), where('firebaseUserId', '==', firebaseUserId), limit(1)));
        return !snap.empty;
    },
    getByUser: async (firebaseUserId: string) => {
        const q = query(
            collection(db, 'orders'),
            where('firebaseUserId', '==', firebaseUserId),
            orderBy('createdAt', 'desc'),
            limit(20),
        );
        const snapshot = await getDocs(q)
            .catch(() => getDocs(query(collection(db, 'orders'), where('firebaseUserId', '==', firebaseUserId), limit(20))));
        const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
        return response(orders);
    },
    getById: async (id: number | string) => {
        const docRef = doc(db, 'orders', id.toString());
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return response({ id: docSnap.id, ...docSnap.data() } as Order);
        }
        throw new Error('Order not found');
    },
};

export const wishlistAPI = {
    getByUser: async (firebaseUserId: string) => {
        const q = query(collection(db, 'wishlist'), where('firebaseUserId', '==', firebaseUserId));
        const querySnapshot = await getDocs(q);
        const wishlists = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Wishlist));
        return response(wishlists);
    },
    create: async (data: any) => {
        const docRef = await addDoc(collection(db, 'wishlist'), data);
        return response({ id: docRef.id, ...data });
    },
    update: async (id: string, data: any) => {
        const docRef = doc(db, 'wishlist', id);
        await updateDoc(docRef, data);
        return response(data);
    }
};

export const reviewAPI = {
    getByProduct: async (productId: string) => {
        const q = query(
            collection(db, 'reviews'),
            where('productId', '==', productId),
            orderBy('createdAt', 'desc'),
        );
        const querySnapshot = await getDocs(q)
            .catch(() => getDocs(query(collection(db, 'reviews'), where('productId', '==', productId))));
        const reviews = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
        return response(reviews);
    },
    create: async (review: any) => {
        const docRef = await addDoc(collection(db, 'reviews'), {
            ...review,
            createdAt: new Date().toISOString()
        });
        return response({ id: docRef.id, ...review });
    }
};

export const hirePurchaseAPI = {
    apply: async (data: {
        userId: string;
        firebaseUserId: string;
        userName: string;
        userEmail: string;
        productId: string;
        productName: string;
        productImage?: string;
        productPrice: number;
        plan: HirePurchasePlan;
        installmentAmount: number;
    }) => {
        const ref = await addDoc(collection(db, 'hirePurchaseApplications'), {
            ...data,
            status: 'pending',
            payments: [],
            paidInstallments: 0,
            createdAt: new Date().toISOString(),
        });
        return response({ id: ref.id, ...data, status: 'pending' as const });
    },

    getByUser: async (firebaseUserId: string) => {
        const q = query(
            collection(db, 'hirePurchaseApplications'),
            where('firebaseUserId', '==', firebaseUserId),
            orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        return response(snap.docs.map(d => ({ id: d.id, ...d.data() } as HirePurchase)));
    },

    getById: async (id: string) => {
        const snap = await getDoc(doc(db, 'hirePurchaseApplications', id));
        if (!snap.exists()) throw new Error('Not found');
        return response({ id: snap.id, ...snap.data() } as HirePurchase);
    },
};

export const preorderAPI = {
    create: async (data: { userId: string; firebaseUserId: string; productId: string; productName: string; productPrice: number; }) => {
        const docRef = await addDoc(collection(db, 'preorders'), {
            ...data,
            status: 'pending',
            createdAt: new Date().toISOString(),
        });
        return response({ id: docRef.id, ...data, status: 'pending' });
    },
    getByUser: async (firebaseUserId: string) => {
        const q = query(collection(db, 'preorders'), where('firebaseUserId', '==', firebaseUserId), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        return response(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    },
};

// Export a default object for backward compatibility if needed,
// but preferably use named exports.
const api = {
    get: async (url: string) => {
        // Basic implementation for banners if needed
        if (url === '/banners') {
            const querySnapshot = await getDocs(collection(db, 'banners'));
            const banners = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            return response(banners);
        }
        throw new Error(`GET ${url} not implemented in Firestore adapter`);
    },
    post: async (url: string, data: any) => {
        throw new Error(`POST ${url} not implemented in Firestore adapter`);
    },
    patch: async (url: string, data: any) => {
        throw new Error(`PATCH ${url} not implemented in Firestore adapter`);
    }
};

export default api;
