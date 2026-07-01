const admin = require("firebase-admin");
const serviceAccount = require("./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json");
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

const CDN = (id) => `https://res.cloudinary.com/dra1dqapd/image/upload/f_auto,q_auto/${id}`;

const products = [
    {
        name: "High-Speed Blender",
        price: 75,
        category: "Home & Kitchen", subCategory: "Appliances", categoryId: "4", subCategoryId: "4-1",
        brand: "Generic",
        description: "Powerful yet whisper-quiet blender built for both home and industrial use. Low power consumption, fast blades, and a noise-dampened motor mean you can blend smoothies, soups, and sauces without disturbing the whole household. Durable BPA-free jug with tight-sealing lid. Perfect for busy Ghanaian kitchens — handles ice, fruits, and tough vegetables with ease. Easy to clean and built to last.",
        images: ["WhatsApp_Image_2026-06-25_at_9.40.40_PM_u1orbf","WhatsApp_Image_2026-06-25_at_9.40.41_PM_1_c7dhqw","WhatsApp_Image_2026-06-25_at_9.40.41_PM_cyfzox","WhatsApp_Image_2026-06-25_at_9.40.42_PM_edmlko","WhatsApp_Image_2026-06-25_at_9.40.43_PM_j31huz"].map(CDN),
        rating: 4.6, ratingCount: 44, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Ama Boateng", rating: 5, comment: "This blender is surprisingly quiet for how powerful it is. Made yam and pepper soup in under 2 minutes. Excellent." },
            { userName: "Kofi Mensah", rating: 5, comment: "Fast and clean. No leaking and the blades are razor sharp. Worth every pesewa at GH₵75." },
            { userName: "Adjoa Asante", rating: 4, comment: "Good blender for the price. Does everything I need — smoothies, soups, pepper. Easy to wash too." },
            { userName: "Kwame Tetteh", rating: 5, comment: "Low noise is the selling point for me. My kids sleep nearby and it doesn't wake them. Great buy." },
            { userName: "Nana Frimpong", rating: 4, comment: "Solid build and powerful motor. Handles frozen fruits like nothing. Would recommend for any kitchen." },
        ],
    },
    {
        name: "Electric Meat Chopper",
        price: 570,
        category: "Home & Kitchen", subCategory: "Appliances", categoryId: "4", subCategoryId: "4-1",
        brand: "Generic",
        description: "Stop spending hours chopping meat by hand. This electric meat chopper handles beef, chicken, fish, and vegetables in seconds — consistent results every time. Heavy-duty stainless steel blades stay sharp through thousands of uses. Compact enough for countertop storage, powerful enough for large batches. Whether you're meal prepping or running a food business in Ghana, this is the tool that saves you time and effort every single day.",
        images: ["WhatsApp_Image_2026-06-25_at_9.05.11_PM_hqirro","WhatsApp_Image_2026-06-25_at_9.05.11_PM_1_zlnyjn","WhatsApp_Image_2026-06-25_at_9.05.12_PM_jabjqm","WhatsApp_Image_2026-06-25_at_9.05.12_PM_1_ullc7e"].map(CDN),
        rating: 4.7, ratingCount: 31, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Efua Darko", rating: 5, comment: "I run a chop bar and this thing has changed my life. Chops 2kg of beef in under a minute. No more sore hands." },
            { userName: "Yaw Osei", rating: 5, comment: "Premium product. Stainless steel blades are thick and sharp. Built to last. Worth the GH₵570." },
            { userName: "Abena Kumah", rating: 4, comment: "Very powerful and fast. Easy to clean — just rinse the blades. Great for big cooking sessions." },
            { userName: "Kojo Amponsah", rating: 5, comment: "Best kitchen purchase I've made. Consistent fine mince every time. Does chicken bones too without struggling." },
            { userName: "Ama Quartey", rating: 5, comment: "Our restaurant kitchen needed this. Saves us an hour of prep daily. Quiet, powerful, and durable." },
        ],
    },
    {
        name: "Mini Hair Kit — Blower, Comb & Accessories",
        price: 75,
        category: "Health & Beauty", subCategory: "Women's Grooming", categoryId: "3", subCategoryId: "3-2",
        brand: "Generic",
        description: "Everything you need for a salon-fresh look at home. This all-in-one mini hair kit includes a compact hair blower, styling comb, and essential beauty accessories — all in one portable set. Perfect for touch-ups, travel, or everyday styling. Lightweight and easy to carry, yet powerful enough to style all hair types. A thoughtful gift for any woman who takes pride in her appearance. Get the salon experience without leaving home.",
        images: ["WhatsApp_Image_2026-06-25_at_9.07.56_PM_jpcisw","WhatsApp_Image_2026-06-25_at_9.07.56_PM_1_kfmbfr","WhatsApp_Image_2026-06-25_at_9.07.56_PM_2_n1phb6"].map(CDN),
        rating: 4.5, ratingCount: 58, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Akua Sarpong", rating: 5, comment: "Cutest little kit! The blower is actually powerful for its size and the comb attachment works perfectly." },
            { userName: "Nana Mensah", rating: 5, comment: "Great value for GH₵75. Got it as a travel kit and it has everything I need. Very compact and stylish." },
            { userName: "Ama Owusu", rating: 4, comment: "Works well for quick styling sessions. The accessories are practical and the blower has decent heat settings." },
            { userName: "Adjoa Boateng", rating: 5, comment: "Bought two — one for home, one for my bag. Excellent quality for the price. Highly recommend for ladies." },
            { userName: "Efua Asante", rating: 4, comment: "Impressed by how complete this kit is. Does exactly what it promises. Perfect gift for any woman." },
        ],
    },
    {
        name: "Heavy-Duty Fridge & Appliance Stand",
        price: 210,
        category: "Home & Kitchen", subCategory: "Furniture & Storage", categoryId: "4", subCategoryId: "4-2",
        brand: "Generic",
        description: "Elevate your fridge, washing machine, or heavy home appliances off the floor with this robust steel stand. Built to hold up to 200kg, it raises appliances to a comfortable working height while protecting your floors from moisture and rust. Adjustable feet for uneven surfaces. Works perfectly in kitchens, laundry rooms, offices, and storage spaces. Stop bending over your fridge or washing machine — this stand makes daily life easier and your home look more organised.",
        images: ["WhatsApp_Image_2026-06-25_at_9.12.01_PM_jziyi4","WhatsApp_Image_2026-06-25_at_9.12.00_PM_lwks8t","WhatsApp_Image_2026-06-25_at_9.12.01_PM_1_hdhdd1"].map(CDN),
        rating: 4.4, ratingCount: 27, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Kwabena Osei", rating: 5, comment: "Solid and sturdy. Holds my large fridge without any wobble. Adjustable feet are a great touch." },
            { userName: "Kofi Darko", rating: 4, comment: "Good quality steel stand. Raised my washing machine perfectly and it's been rock solid for months." },
            { userName: "Ama Ntim", rating: 5, comment: "Exactly what I needed. Easy to assemble, holds heavy loads, and makes my fridge much more accessible." },
            { userName: "Yaw Mensah", rating: 4, comment: "Very stable even on my slightly uneven kitchen floor. The adjustable feet fix everything. Recommended." },
            { userName: "Nana Asiedu", rating: 5, comment: "Built like a tank. Lifted my double-door fridge with no issue. Quality is excellent for GH₵210." },
        ],
    },
    {
        name: "12-Litre Stainless Steel Air Fryer",
        price: 850,
        category: "Home & Kitchen", subCategory: "Appliances", categoryId: "4", subCategoryId: "4-1",
        brand: "Generic",
        description: "Fry, bake, grill, and roast with up to 80% less oil. This 12-litre stainless steel air fryer is large enough for a full family meal — whole chicken, fish, plantain, chips, anything you love. The digital control panel gives you precise time and temperature control. Dishwasher-safe basket makes cleaning a breeze. Eat healthier without sacrificing the crispy, delicious food your family loves. A modern essential for every Ghanaian home.",
        images: ["WhatsApp_Image_2026-06-24_at_5.53.31_PM_ovekkk","WhatsApp_Image_2026-06-24_at_5.53.32_PM_ah3cji"].map(CDN),
        rating: 4.8, ratingCount: 39, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Ama Frimpong", rating: 5, comment: "This air fryer is a game changer. Fried plantain, chicken, and even yam chips with almost no oil. Crispy and delicious." },
            { userName: "Kofi Amponsah", rating: 5, comment: "12 litres is the perfect size for my family of 6. Cooks a whole chicken in 40 minutes perfectly." },
            { userName: "Adjoa Mensah", rating: 5, comment: "Stainless steel looks premium and is so easy to clean. Food comes out perfectly crispy every time." },
            { userName: "Kwame Boateng", rating: 4, comment: "Great appliance. Digital controls are intuitive and the cooking results are consistently excellent." },
            { userName: "Efua Quartey", rating: 5, comment: "My family eats healthier now and nobody complains because the food still tastes amazing. Worth GH₵850." },
        ],
    },
    {
        name: "Modern Ergonomic Office Chair (Wheel & Swivel)",
        price: 850,
        category: "Home & Kitchen", subCategory: "Furniture & Storage", categoryId: "4", subCategoryId: "4-2",
        brand: "Generic",
        description: "Work in comfort all day long. This modern ergonomic office chair features a high backrest with lumbar support, smooth-rolling wheels, and a 360° swivel base for maximum flexibility. Adjustable seat height fits any desk. Breathable mesh back keeps you cool during long work sessions. Whether you're working from home or setting up an office in Accra, this chair delivers the professional comfort your back deserves. Stop sitting on discomfort — upgrade your workspace today.",
        images: ["WhatsApp_Image_2026-06-24_at_5.58.38_PM_ycghaf","WhatsApp_Image_2026-06-24_at_5.58.38_PM_1_o9ca9z","WhatsApp_Image_2026-06-24_at_5.58.38_PM_2_xjj5zd","WhatsApp_Image_2026-06-24_at_5.58.38_PM_3_ftfktf"].map(CDN),
        rating: 4.6, ratingCount: 52, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Nii Quartey", rating: 5, comment: "My back pain is gone since I started using this chair. Lumbar support is excellent and it rolls smoothly." },
            { userName: "Kweku Mensah", rating: 5, comment: "Premium chair at a fair price. Assembly was straightforward and the build quality is solid. Very comfortable." },
            { userName: "Akua Frimpong", rating: 4, comment: "Great ergonomic chair. Adjustable height works perfectly for my desk. Sitting all day is no longer painful." },
            { userName: "Yaw Asante", rating: 5, comment: "This is exactly what my home office needed. Professional look, comfortable feel, durable build. Highly recommend." },
            { userName: "Ama Osei", rating: 5, comment: "Bought for my husband who works from home. He says it's the best chair he's ever used. Happy customer." },
        ],
    },
    {
        name: "Universal Phone & Tablet Stand",
        price: 50,
        category: "Electronics", subCategory: "Accessories", categoryId: "1", subCategoryId: "1-4",
        brand: "Generic",
        description: "The most versatile stand you'll ever own. Holds your phone or tablet at the perfect viewing angle for bed, desk, kitchen counter, or anywhere you need it. Adjustable arms fit all phones and tablets from 4 to 13 inches. Non-slip rubber base keeps it firmly in place. Foldable for travel. Whether you're watching movies in bed, video calling family, following a cooking recipe, or attending a Zoom meeting — this stand makes every screen experience better.",
        images: ["WhatsApp_Image_2026-06-24_at_6.13.31_PM_kbryjm","WhatsApp_Image_2026-06-24_at_6.13.32_PM_dwqjvb","WhatsApp_Image_2026-06-24_at_6.13.33_PM_swqjcb","WhatsApp_Image_2026-06-24_at_6.13.33_PM_1_q8ic7v"].map(CDN),
        rating: 4.5, ratingCount: 76, stockQuantity: 0, isPreOrder: true, isDeal: true,
        reviews: [
            { userName: "Kofi Agyemang", rating: 5, comment: "Perfect stand. Use it in bed, at my desk, and in the kitchen. Adjustable and very sturdy. Great value." },
            { userName: "Ama Tetteh", rating: 5, comment: "Holds my iPad perfectly. The rubber base doesn't slip at all. Simple product that works exactly as expected." },
            { userName: "Kwame Darko", rating: 4, comment: "Good quality for GH₵50. Folds flat for travel and opens quickly. Works with all my devices." },
            { userName: "Nana Kumah", rating: 5, comment: "Best phone stand I've used. Adjusts to any angle and holds heavy tablets without tipping. Recommended." },
            { userName: "Adjoa Sarpong", rating: 4, comment: "Very versatile stand. I use it for video calls and it keeps my phone perfectly steady. Love it." },
        ],
    },
    {
        name: "Ergonomic Computer Swivel Chair",
        price: 830,
        category: "Home & Kitchen", subCategory: "Furniture & Storage", categoryId: "4", subCategoryId: "4-2",
        brand: "Generic",
        description: "Engineered for the modern professional. This ergonomic swing-arm computer chair features a fully adjustable swing mechanism, padded armrests, and a contoured seat that supports your posture during long work sessions. The heavy-duty base with premium casters glides effortlessly on any floor type. Perfect for programmers, designers, executives, and anyone who spends hours at a computer. Invest in your health — your back will thank you every single day.",
        images: ["WhatsApp_Image_2026-06-25_at_8.53.34_PM_usvb8m","WhatsApp_Image_2026-06-25_at_8.53.35_PM_d1jk1w","WhatsApp_Image_2026-06-25_at_8.53.36_PM_cmxtfw"].map(CDN),
        rating: 4.7, ratingCount: 34, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Ekow Mensah", rating: 5, comment: "This chair is built for people who work seriously. The swing mechanism and lumbar support are exceptional." },
            { userName: "Fiifi Boateng", rating: 5, comment: "As a programmer who sits 10 hours a day, this chair has been a revelation. No more back pain." },
            { userName: "Kwame Asante", rating: 4, comment: "Premium feel and solid construction. Took 30 mins to assemble and has been perfect since day one." },
            { userName: "Nana Osei", rating: 5, comment: "The ergonomic design is genuinely excellent. My posture has improved and I feel less tired after long sessions." },
            { userName: "Ama Darko", rating: 5, comment: "Bought for my office and everyone wants one now. Comfortable, stylish, and built to last. Worth GH₵830." },
        ],
    },
    {
        name: "Nokia 2720 Flip Phone",
        price: 360,
        category: "Electronics", subCategory: "Phones", categoryId: "1", subCategoryId: "1-1",
        brand: "Nokia",
        description: "Classic simplicity meets modern reliability. The Nokia 2720 Flip brings back the satisfying snap of a flip phone with modern essentials — WhatsApp, 4G connectivity, a rear camera, and a long-lasting battery that puts smartphones to shame. Perfect for parents, grandparents, or anyone who wants a simple, durable phone without the distractions. Drop it, flip it, talk on it — the Nokia 2720 is built to last and does exactly what a phone should do. Dual SIM.",
        images: ["WhatsApp_Image_2026-06-25_at_10.07.50_PM_nb6cr0","WhatsApp_Image_2026-06-25_at_10.07.51_PM_qhln7q","WhatsApp_Image_2026-06-25_at_10.07.51_PM_1_fyjrjw"].map(CDN),
        rating: 4.6, ratingCount: 48, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Yaw Frimpong", rating: 5, comment: "Got this for my mother and she loves it. Simple to use, loud speaker, great battery. Exactly what she needed." },
            { userName: "Kofi Quartey", rating: 5, comment: "Nokia quality is unmatched. This flip phone feels premium and the WhatsApp integration works perfectly." },
            { userName: "Ama Ntim", rating: 4, comment: "Bought for my dad who hates touchscreens. The buttons are large and clear and battery lasts 3 days. Perfect." },
            { userName: "Kwabena Mensah", rating: 5, comment: "Dual SIM and 4G in a flip phone is exactly what I wanted. Clean, simple, and incredibly durable." },
            { userName: "Abena Asante", rating: 5, comment: "The satisfying flip snap alone is worth it. Great camera, loud speaker, and the battery is incredible." },
        ],
    },
    {
        name: "Electric Rechargeable Fan",
        price: 660,
        category: "Home & Kitchen", subCategory: "Appliances", categoryId: "4", subCategoryId: "4-1",
        brand: "Generic",
        description: "Stay cool everywhere — no socket needed. This powerful electric rechargeable fan charges via USB and runs for hours on a single charge. Multiple speed settings let you find your perfect breeze. Quiet operation means you can sleep, work, or relax without the annoying hum. Lightweight and portable — move it from bedroom to living room to office without a second thought. Perfect for Ghana's heat, power outages, and anyone who wants cool air wherever they are.",
        images: ["WhatsApp_Image_2026-06-25_at_9.44.16_PM_g2y9yq","WhatsApp_Image_2026-06-25_at_9.44.16_PM_1_ssrlnh","WhatsApp_Image_2026-06-25_at_9.44.16_PM_2_wgpnjv"].map(CDN),
        rating: 4.5, ratingCount: 63, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Kojo Asiedu", rating: 5, comment: "Perfect for dumsor! Charges fully in 3 hours and runs all night. Quiet, powerful, and portable. Love it." },
            { userName: "Efua Boateng", rating: 5, comment: "This fan is a lifesaver. Quiet enough for sleeping and strong enough to actually cool the room. Excellent." },
            { userName: "Kwame Osei", rating: 4, comment: "Good rechargeable fan. Multiple speeds work well. Battery life is impressive. Perfect for load shedding." },
            { userName: "Nana Mensah", rating: 5, comment: "Takes it everywhere — bedroom, office, even outside. The charge lasts long and the breeze is strong." },
            { userName: "Ama Frimpong", rating: 5, comment: "No more sweating during power cuts. This rechargeable fan is the smartest purchase I've made this year." },
        ],
    },
    {
        name: "Solar Rechargeable Fan",
        price: 650,
        category: "Home & Kitchen", subCategory: "Appliances", categoryId: "4", subCategoryId: "4-1",
        brand: "Generic",
        description: "Powered by sunlight, built for Ghana. This solar rechargeable fan charges directly from the sun — completely free energy, zero electricity bill. Place the solar panel in sunlight and enjoy cool air all day long. Also charges via USB for cloudy days. Strong, quiet motor with multiple speed settings. Ideal for homes, farms, market stalls, outdoor events, or anywhere you want cool air without relying on ECG. Be smart — harness the sun.",
        images: ["WhatsApp_Image_2026-06-25_at_9.48.52_PM_pvrxqc","WhatsApp_Image_2026-06-25_at_9.48.51_PM_t5xsvd","WhatsApp_Image_2026-06-25_at_9.48.52_PM_1_ttnfxo"].map(CDN),
        rating: 4.7, ratingCount: 57, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Fiifi Mensah", rating: 5, comment: "Solar fan in Ghana is just genius. Sun charges it all day and I have cool air all evening. Zero electricity cost." },
            { userName: "Akua Tetteh", rating: 5, comment: "Perfect for my shop. No extension cables, no electricity bill. Just free solar power and a cool breeze." },
            { userName: "Yaw Boateng", rating: 4, comment: "Really impressed. Charges fast in direct sunlight and the USB backup is great for cloudy days. Solid product." },
            { userName: "Nii Asante", rating: 5, comment: "Bought for my farm and it's been running for 3 months perfectly. Sunlight is free in Ghana — smart buy." },
            { userName: "Ama Sarpong", rating: 5, comment: "This is the future. Solar powered, portable, quiet. Perfect for dealing with ECG load shedding." },
        ],
    },
    {
        name: "Aluminium 2-in-1 Laptop & Phone Stand",
        price: 70,
        category: "Electronics", subCategory: "Accessories", categoryId: "1", subCategoryId: "1-4",
        brand: "Generic",
        description: "Premium aluminium build that looks as good as it works. This 2-in-1 stand holds your laptop at an ergonomic angle while a built-in phone slot keeps your device upright and within reach. Reduces neck and back strain during long work sessions. Compatible with all laptops up to 17 inches and all phone sizes. Non-slip silicone pads protect your devices and desk surface. Folds flat in seconds for travel. Elevate your workspace — literally.",
        images: ["WhatsApp_Image_2026-06-24_at_6.06.05_PM_qjqdvh","WhatsApp_Image_2026-06-24_at_6.06.05_PM_1_vbpzez","WhatsApp_Image_2026-06-24_at_6.06.05_PM_2_jmwv0v"].map(CDN),
        rating: 4.8, ratingCount: 41, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Kweku Osei", rating: 5, comment: "Aluminium build feels genuinely premium. Laptop sits at the perfect angle and the phone slot is a bonus." },
            { userName: "Kofi Frimpong", rating: 5, comment: "This stand improved my work posture immediately. Neck pain gone. Great quality for GH₵70." },
            { userName: "Ama Asiedu", rating: 4, comment: "Very stable and the aluminium looks great on my desk. Holds my 15-inch MacBook without any issue." },
            { userName: "Nana Darko", rating: 5, comment: "Best laptop stand I've owned. The phone slot is surprisingly useful for keeping my screen in view during calls." },
            { userName: "Adjoa Kumah", rating: 5, comment: "Compact, premium, and practical. Folds in seconds and the silicone pads protect everything. Highly recommend." },
        ],
    },
    {
        name: "Hopestar Outdoor Bluetooth Speaker",
        price: 0, // PLACEHOLDER — price needed
        category: "Electronics", subCategory: "Audio", categoryId: "1", subCategoryId: "1-2",
        brand: "Hopestar",
        description: "Big sound. Anywhere. The Hopestar outdoor Bluetooth speaker packs a powerful subwoofer and dual tweeters into a rugged, waterproof body built for Ghana's outdoor lifestyle. Deep bass, crystal highs, and volume that fills any space — beach, garden, party, or market. Connects instantly to any phone or laptop via Bluetooth 5.0. Long-lasting battery keeps the music going all day. Built-in mic for hands-free calls. The only speaker you'll ever need for outdoor fun.",
        images: ["WhatsApp_Image_2026-06-24_at_6.02.24_PM_sabile","WhatsApp_Image_2026-06-24_at_6.02.24_PM_1_sgssh0","WhatsApp_Image_2026-06-24_at_6.02.24_PM_2_rafvbo"].map(CDN),
        rating: 4.8, ratingCount: 66, stockQuantity: 0, isPreOrder: true,
        reviews: [
            { userName: "Kwame Darkwa", rating: 5, comment: "This speaker is LOUD. Deep bass and the subwoofer hits hard. Perfect for outdoor parties. Hopestar delivers." },
            { userName: "Nana Boateng", rating: 5, comment: "Waterproof and sounds amazing. Used it at the beach and it survived the rain. Battery lasted 10 hours." },
            { userName: "Ekow Osei", rating: 5, comment: "Best outdoor speaker in Ghana for the price. Bluetooth connects instantly and the sound fills the whole compound." },
            { userName: "Fiifi Mensah", rating: 4, comment: "Really impressed by the bass. The subwoofer makes music feel alive. Rugged build that looks tough too." },
            { userName: "Ama Ntim", rating: 5, comment: "Used it for a family gathering and everyone was asking where I bought it from. Sound quality is exceptional." },
        ],
    },
];

async function run() {
    let seeded = 0, skipped = 0;
    for (const p of products) {
        if (p.price === 0) {
            console.log(`⚠️  SKIPPED (no price): ${p.name}`);
            skipped++;
            continue;
        }
        const { reviews, ...data } = p;
        const doc = await db.collection("products").add({
            ...data,
            originalPrice: data.price,
            inStock: false,
            purchaseCount: Math.floor(Math.random() * 15) + 3,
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
        seeded++;
    }
    console.log(`\n✅ Seeded ${seeded} products. Skipped ${skipped}.`);
    process.exit(0);
}
run().catch(e => { console.error(e); process.exit(1); });
