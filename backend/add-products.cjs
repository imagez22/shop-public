const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const serviceAccount = require("./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json");

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

const products = [
    {
        name: "Smartphone Stand",
        description: "Adjustable smartphone stand for desk use — perfect for hands-free browsing, video calls, and content creation.",
        price: 17,
        originalPrice: 17,
        images: [],
        categoryId: "1",
        subCategoryId: "1-4",
        brand: "",
        rating: 0,
        ratingCount: 0,
        stockQuantity: 10,
        inStock: true,
        isDeal: false,
        isBestseller: false,
        createdAt: new Date().toISOString(),
    },
];

async function main() {
    for (const p of products) {
        const ref = await db.collection("products").add(p);
        console.log(`Added "${p.name}" → ${ref.id}`);
    }
    console.log("Done.");
    process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
