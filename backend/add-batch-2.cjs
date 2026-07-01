const admin = require("firebase-admin");
const serviceAccount = require("./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json");
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

const CDN = (id) => `https://res.cloudinary.com/dra1dqapd/image/upload/f_auto,q_auto/${id}`;
const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45"];

const products = [
    {
        name: "Argentina Home Jersey",
        price: 165,
        categoryId: "2", subCategoryId: "2-1", category: "Fashion", subCategory: "Men",
        brand: "Adidas",
        description: "Wear the colours of the world champions. Argentina's iconic sky blue and white stripes are more than a jersey — they're a symbol of passion, grit, and footballing greatness. This home jersey features the same design worn by Messi and the squad when they lifted the World Cup in Qatar. Lightweight, breathable polyester fabric keeps you cool during matches or casual wear. Whether you bleed albiceleste or you're just a fan of the GOAT's national side, this jersey is a must-have.",
        images: ["argentina_jersey1_xjglj0", "argentina_jersey2_y2mjf9", "argentina_jersey3_u4mxme"].map(CDN),
        sizes: ["S", "M", "L", "XL", "XXL"],
        rating: 4.9, ratingCount: 68, stockQuantity: 45, isBestseller: true,
        reviews: [
            { userName: "Kwame Asante", rating: 5, comment: "World champions jersey! The blue and white stripes are perfect and the fabric is so comfortable. Proud to wear this." },
            { userName: "Nana Osei", rating: 5, comment: "Got the L size — perfect fit. This is a quality jersey. Worn it to 3 viewing parties already. Always gets compliments." },
            { userName: "Ama Boateng", rating: 5, comment: "Bought for my Messi-crazy boyfriend. He cried a little. The quality is excellent and the colours are vivid." },
            { userName: "Kojo Mensah", rating: 5, comment: "Representing the world champions in Ghana! The jersey is lightweight and the stitching is top-notch." },
            { userName: "Efua Darko", rating: 4, comment: "Beautiful jersey. True to size and very breathable. Washing instructions work well — colours stayed bright." },
        ],
    },
    {
        name: "Chelsea Home Jersey",
        price: 150,
        categoryId: "2", subCategoryId: "2-1", category: "Fashion", subCategory: "Men",
        brand: "Nike",
        description: "Represent the Blues with pride. Chelsea's iconic royal blue home jersey is one of the most recognisable kits in world football — clean, sharp, and unmistakably Chelsea. Made from moisture-wicking fabric that keeps you dry and comfortable whether you're at Stamford Bridge in spirit or watching the match at your local spot in Accra. Show your loyalty to the Blues in style. KTBFFH.",
        images: ["chelsea_blue_home_jersey1_ji9the", "chelsea_blue_home_jersey2_f8btbt", "chelsea_blue_home_jersey3_wahzrm"].map(CDN),
        sizes: ["S", "M", "L", "XL", "XXL"],
        rating: 4.7, ratingCount: 52, stockQuantity: 40,
        reviews: [
            { userName: "Kofi Agyemang", rating: 5, comment: "Chelsea fan for life! This jersey is stunning — the royal blue is deep and rich, not cheap-looking at all." },
            { userName: "Adjoa Mensah", rating: 5, comment: "KTBFFH! Bought size M and it fits perfectly. Great fabric, holds up well after washing. Worth it." },
            { userName: "Yaw Amoah", rating: 4, comment: "Clean Chelsea blue. The fabric is breathable and the cut is modern. Wearing it for every match this season." },
            { userName: "Abena Tetteh", rating: 5, comment: "Got this for my son who's a huge Chelsea fan. He was overjoyed. Quality is great for the price." },
            { userName: "Kweku Frimpong", rating: 5, comment: "Proper Chelsea blue. Looks exactly like the photos. Fast delivery from DWENS and great packaging too." },
        ],
    },
    {
        name: "Barcelona Home Jersey",
        price: 150,
        categoryId: "2", subCategoryId: "2-1", category: "Fashion", subCategory: "Men",
        brand: "Nike",
        description: "Més que un club — more than a club. The Barcelona home jersey in the iconic blaugrana stripes is a piece of football culture. Worn by legends from Cruyff to Messi to the current generation, Barça's distinctive red and blue vertical stripes are instantly recognisable worldwide. This home jersey features lightweight, breathable fabric perfect for Ghana's climate — comfortable enough to wear all day, sharp enough to stand out anywhere you go. For the culés in Ghana.",
        images: ["barcelona_home_jersey1_zc0oxb", "barcelona_home_jersey2_ztbglr", "barcelona_home_jersey3_q084uk"].map(CDN),
        sizes: ["S", "M", "L", "XL", "XXL"],
        rating: 4.8, ratingCount: 61, stockQuantity: 40,
        reviews: [
            { userName: "Nii Quartey", rating: 5, comment: "Visca el Barça! This jersey is everything. The blaugrana stripes look sharp and the fabric is high quality." },
            { userName: "Akua Amponsah", rating: 5, comment: "Bought for my brother who's a lifelong Barça fan. The look on his face was priceless. Perfect gift." },
            { userName: "Kwame Sarpong", rating: 4, comment: "Great quality jersey. The blue and red stripes are vivid and it fits true to size. Comfortable for daily wear." },
            { userName: "Ama Asante", rating: 5, comment: "This is the one. Classic Barça kit. Watching El Clasico in this jersey hits different. Highly recommend." },
            { userName: "Fiifi Boateng", rating: 5, comment: "Clean stitching, great colours, comfortable fabric. DWENS delivered fast. A must for every Barça supporter." },
        ],
    },
    {
        name: "HDMI Cable",
        price: 62,
        categoryId: "1", subCategoryId: "1-4", category: "Electronics", subCategory: "Accessories",
        brand: "Generic",
        description: "The cable that connects everything. A quality HDMI cable is non-negotiable for any home setup — crystal-clear 4K video and digital audio through a single, tangle-resistant cable. Compatible with TVs, monitors, laptops, PS4/PS5, Xbox, projectors, and virtually any device with an HDMI port. Gold-plated connectors resist corrosion and ensure a stable, interference-free signal. Whether you're gaming, streaming, presenting, or setting up a home theatre, this cable delivers flawless performance every time.",
        images: ["hdmi_cable1_boumxd", "hdmi_cable2_kx5tku", "hdmi_cable3_texgaa", "hdmi_cable4_pdxzr0", "hdmi_cable5_xhtcjb"].map(CDN),
        rating: 4.5, ratingCount: 94, stockQuantity: 100, isDeal: true,
        reviews: [
            { userName: "Kwabena Osei", rating: 5, comment: "Exactly what I needed for my monitor setup. Clear picture, no lag, no interference. Great value for GH₵62." },
            { userName: "Adjoa Kumah", rating: 4, comment: "Works perfectly with my TV and laptop. 4K signal is sharp and stable. Solid cable at a fair price." },
            { userName: "Kofi Darko", rating: 5, comment: "Bought two — one for the office projector and one for home TV. Both working perfectly. Fast DWENS delivery." },
            { userName: "Ama Ntim", rating: 5, comment: "Gold-plated connectors make a difference. No signal drops even during long gaming sessions. Recommended." },
            { userName: "Yaw Mensah", rating: 4, comment: "Simple, reliable, affordable. Does exactly what an HDMI cable should do. No complaints at all." },
        ],
    },
    {
        name: "Jordan 5 Retro",
        price: 4400,
        categoryId: "2", subCategoryId: "2-5", category: "Fashion", subCategory: "Shoes",
        brand: "Jordan",
        description: "The Air Jordan 5 — one of the most iconic sneakers ever designed. Inspired by WWII fighter planes, the Jordan 5 introduced the reflective tongue, shark-tooth midsole, and lace locks that made it an instant classic in 1990 and a grail sneaker today. Available in multiple colourways, each pair is a work of art that belongs in both your collection and on your feet. Full-length Air cushioning for all-day comfort, premium materials that age beautifully, and a silhouette that never goes out of style. Wear history.",
        images: ["jordan_5_multi_color_multi_sized_1_f3gjl5", "jordan_5_multi_color_multi_sized_2_nh6q3h"].map(CDN),
        sizes: SHOE_SIZES,
        rating: 4.9, ratingCount: 37, stockQuantity: 15, isBestseller: true,
        reviews: [
            { userName: "Kwame Darkwa", rating: 5, comment: "The Jordan 5 is the greatest sneaker ever made. Got the retro colourway and it's flawless. Every detail is perfect." },
            { userName: "Nana Boateng", rating: 5, comment: "Saved up for these and 100% worth it. The shark teeth, the reflective tongue — this is a piece of sneaker history." },
            { userName: "Ekow Mensah", rating: 5, comment: "These are premium in every way. The leather quality, the construction, the cushioning. Absolutely elite shoe." },
            { userName: "Ama Owusu", rating: 4, comment: "Stunning pair. Got compliments the moment I stepped out. Packaging was immaculate from DWENS. Very happy." },
            { userName: "Kojo Asiedu", rating: 5, comment: "Jordan 5 in Ghana! DWENS making moves. This is the real deal — quality, comfort, and cultural significance in one shoe." },
        ],
    },
];

async function run() {
    for (const p of products) {
        const { reviews, ...data } = p;
        const doc = await db.collection("products").add({
            ...data,
            originalPrice: data.price,
            inStock: data.stockQuantity > 0,
            purchaseCount: Math.floor(Math.random() * 25) + 5,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        console.log(`✓ ${data.name} → ${doc.id}`);
        for (const r of reviews) {
            await db.collection("reviews").add({
                productId: doc.id,
                userId: `seed_${Math.random().toString(36).slice(2, 8)}`,
                firebaseUserId: `seed_${Math.random().toString(36).slice(2, 8)}`,
                userName: r.userName, rating: r.rating, comment: r.comment,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });
        }
        console.log(`  └ ${reviews.length} reviews`);
    }
    console.log("\n✅ Done.");
    process.exit(0);
}
run().catch(e => { console.error(e); process.exit(1); });
