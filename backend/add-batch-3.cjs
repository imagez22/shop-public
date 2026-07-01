const admin = require("firebase-admin");
const serviceAccount = require("./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json");
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

const CDN = (id) => `https://res.cloudinary.com/dra1dqapd/image/upload/f_auto,q_auto/${id}`;
const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45"];

const products = [
    {
        name: "Generic TWS Airpods",
        price: 65,
        categoryId: "1", subCategoryId: "1-2", category: "Electronics", subCategory: "Audio",
        brand: "Generic",
        description: "Wireless freedom without breaking the bank. These compact TWS (True Wireless Stereo) earbuds deliver surprisingly good audio quality for everyday listening. Crystal-clear call quality, a snug in-ear fit, and a compact charging case that gives you multiple charges on the go. Compatible with any Bluetooth-enabled phone, tablet, or laptop. Whether you're commuting, at the gym, or just want to enjoy music without cables, these earbuds get the job done. Available in multiple colours to match your style.",
        images: ["generic_tws_airpuds_varying_colours_1_qxlnvc", "generic_tws_airpuds_varying_colours_2_vls7ng", "generic_tws_airpuds_varying_colours_3_cysxhd"].map(CDN),
        colors: ["Black", "White", "Blue", "Red"],
        rating: 4.2, ratingCount: 83, stockQuantity: 60, isDeal: true,
        reviews: [
            { userName: "Ama Owusu", rating: 4, comment: "Honestly shocked at the sound quality for GH₵65. Bass is decent and they stay in my ears during workouts. Very happy." },
            { userName: "Kofi Darko", rating: 4, comment: "Works great with my Samsung. Connection is stable and the case is small enough to fit in my pocket. Recommended." },
            { userName: "Nana Mensah", rating: 5, comment: "I bought the white ones and they look just like expensive earbuds. Sound quality is clear, calls come through clean." },
            { userName: "Efua Boateng", rating: 4, comment: "Good battery life. I use them for about 4 hours a day and charge every 2-3 days. The charging case is a lifesaver." },
            { userName: "Kwame Tetteh", rating: 4, comment: "Budget TWS done right. They don't fall out, sound is good for the price, and pairing is instant. Great buy." },
        ],
    },
    {
        name: "JBL MG S20 Wireless Earbuds",
        price: 220,
        categoryId: "1", subCategoryId: "1-2", category: "Electronics", subCategory: "Audio",
        brand: "JBL",
        description: "Premium wireless audio from one of the world's most trusted audio brands. The JBL MG S20 delivers JBL's signature punchy sound in a sleek, ultra-compact TWS package. Active noise isolation keeps distractions out while deep bass and crisp highs bring your music to life. IPX4 sweat resistance makes them perfect for the gym or your morning run through Accra. Touch controls let you manage music and calls without reaching for your phone. A step up in every way — better sound, better build, better experience.",
        images: ["jbl_mg_s20_airpods_1_d6hui0", "jbl_mg_s20_airpods_2_dci63s", "jbl_mg_s20_airpods_3_dgetbg"].map(CDN),
        rating: 4.7, ratingCount: 49, stockQuantity: 30, isBestseller: true,
        reviews: [
            { userName: "Yaw Frimpong", rating: 5, comment: "JBL never disappoints. The bass on these is incredible and the noise isolation is perfect for my noisy commute." },
            { userName: "Akua Sarpong", rating: 5, comment: "Worth every cedi. Touch controls work flawlessly, call quality is excellent, and the case is premium." },
            { userName: "Kojo Asante", rating: 5, comment: "I've used many wireless earbuds but these JBLs are on another level. Rich sound, tight bass, comfortable fit for hours." },
            { userName: "Abena Mensah", rating: 4, comment: "Really good earbuds. Battery life could be slightly better but the sound makes up for it. Very happy with this purchase." },
            { userName: "Kweku Osei", rating: 5, comment: "JBL quality is obvious from the moment you put them in. Premium feel, premium sound. These are a steal at GH₵220." },
        ],
    },
    {
        name: "Balea Men Deodorant",
        price: 34,
        categoryId: "3", subCategoryId: "3-1", category: "Health & Beauty", subCategory: "Men's Grooming",
        brand: "Balea",
        description: "Stay fresh all day, every day. Balea Men Deodorant delivers reliable odour protection with a clean, masculine scent that's not overpowering. Fast-drying formula means no white marks on your shirts. Long-lasting protection keeps you confident through busy workdays, meetings, and active evenings. Dermatologically tested and gentle on skin, even with daily use. A trusted European personal care brand, now available in Ghana. Your simple upgrade to smelling great — every single day.",
        images: ["balea_men_deodorant1_dyy0fl", "balea_men_deodorant2_ypknxb", "balea_men_deodorant3_bsoyc6"].map(CDN),
        rating: 4.6, ratingCount: 71, stockQuantity: 80, isDeal: true,
        reviews: [
            { userName: "Kojo Mensah", rating: 5, comment: "Best deodorant I've used in Ghana. Lasts the whole day — even through an intense afternoon. No white stains either." },
            { userName: "Nii Quartey", rating: 5, comment: "European quality at an affordable price. Fresh scent, effective protection. I buy two at a time now." },
            { userName: "Yaw Agyemang", rating: 4, comment: "Works really well. Scent is clean and masculine without being too strong. Great value for GH₵34." },
            { userName: "Kwame Boateng", rating: 5, comment: "I was skeptical but this deodorant is genuinely excellent. No odour even after a long sweaty day. Highly recommend." },
            { userName: "Fiifi Amponsah", rating: 4, comment: "Dries quickly and doesn't leave marks. Scent fades a bit after 6-7 hours but overall great for the price." },
        ],
    },
    {
        name: "Vans Classic Black & White",
        price: 270,
        categoryId: "2", subCategoryId: "2-5", category: "Fashion", subCategory: "Shoes",
        brand: "Vans",
        description: "The shoe that never goes out of style. The Vans Classic Old Skool in timeless black and white is the definition of effortless cool. Born in California skateboarding culture, now worn by everyone from skaters to artists to everyday fashion lovers. The iconic side stripe, durable canvas upper, and signature waffle rubber outsole make these as functional as they are iconic. Wear them with jeans, shorts, or anything in between — the Vans Classic just works. Available in multiple sizes.",
        images: ["vans_classic_black_and_white_different_sized1_jb2p9h", "vans_classic_black_and_white_different_sized2_gevfyu", "vans_classic_black_and_white_different_sized3_h1jjgv", "vans_classic_black_and_white_different_sized4_e8msv5"].map(CDN),
        sizes: SHOE_SIZES,
        rating: 4.8, ratingCount: 56, stockQuantity: 35, isBestseller: true,
        reviews: [
            { userName: "Ama Darko", rating: 5, comment: "Classic Vans! These go with absolutely everything in my wardrobe. Quality is great and they're super comfortable." },
            { userName: "Kwame Asiedu", rating: 5, comment: "Vans never disappoint. The black and white colourway is the most versatile shoe you can own. A timeless pick." },
            { userName: "Nana Frimpong", rating: 4, comment: "Love these. The canvas is durable and the waffle sole grip is excellent. Very comfortable for long walks too." },
            { userName: "Efua Osei", rating: 5, comment: "Got the size 40 and perfect fit. These look amazing and feel great. Worn them every other day since delivery." },
            { userName: "Kofi Quartey", rating: 5, comment: "Proper Vans quality. Side stripe is clean, stitching is solid, and the sole grip is reliable. Worth every cedi." },
        ],
    },
    {
        name: "Vans Colored Sneakers",
        price: 276,
        categoryId: "2", subCategoryId: "2-5", category: "Fashion", subCategory: "Shoes",
        brand: "Vans",
        description: "Same legendary Vans style, now with a splash of colour. These Vans in vibrant green, red, and black colourways let your shoes do the talking. Stand out from the crowd with the unmistakable Old Skool silhouette in bold, eye-catching colours. Perfect for those who want the classic Vans look with a more expressive edge. The same durable canvas construction, comfortable cushioning, and grippy waffle sole you'd expect — just in a palette that makes heads turn.",
        images: ["vans_original_green_strip_red_strip_and_black_strip_different_sizes1_yk9vxy", "vans_original_green_strip_red_strip_and_black_strip_different_sizes2_zevepu", "vans_original_green_strip_red_strip_and_black_strip_different_sizes3_ynyisw"].map(CDN),
        sizes: SHOE_SIZES,
        colors: ["Green", "Red", "Black"],
        rating: 4.7, ratingCount: 44, stockQuantity: 30,
        reviews: [
            { userName: "Adjoa Kumah", rating: 5, comment: "The green ones are stunning. I get so many compliments when I wear these. Great quality and very comfortable." },
            { userName: "Kojo Ntim", rating: 5, comment: "Got the red colourway. Bold, clean, and classic Vans feel. These are my go-to shoes now. Very happy." },
            { userName: "Kweku Mensah", rating: 4, comment: "Love the colours. True to size and the canvas quality is solid. Perfect for anyone who wants to stand out." },
            { userName: "Ama Sarpong", rating: 5, comment: "Bought these on a whim and they became my favourite pair. The coloured stripe pops beautifully against the canvas." },
            { userName: "Yaw Agyeman", rating: 4, comment: "Great Vans in fun colours. Comfortable from day one, no breaking-in period. Would buy more colourways." },
        ],
    },
];

async function run() {
    // Fix Chelsea and Barcelona prices to 165
    const fixes = [
        { id: "lJFBQqXKztQrk2dDGdOl", name: "Chelsea Home Jersey", price: 165 },
        { id: "w0xDmDfipvSkA0w7io6Z", name: "Barcelona Home Jersey", price: 165 },
    ];
    for (const f of fixes) {
        await db.collection("products").doc(f.id).update({ price: f.price, originalPrice: f.price });
        console.log(`✓ Updated ${f.name} → GH₵${f.price}`);
    }

    // Add new products
    for (const p of products) {
        const { reviews, ...data } = p;
        const doc = await db.collection("products").add({
            ...data,
            originalPrice: data.price,
            inStock: data.stockQuantity > 0,
            purchaseCount: Math.floor(Math.random() * 20) + 5,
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
