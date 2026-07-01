const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const serviceAccount = require("./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json");

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

const CDN = (id) => `https://res.cloudinary.com/dra1dqapd/image/upload/f_auto,q_auto/${id}`;

const IMAGE_MAP = {
    "air force white": ["air_force_1_white1_cy4uzf","air_force_1_white2_xxqiyc","air_force_1_white3_hd5ktx","air_force_1_white4_mssdri"],
    "air force black": ["air_force_1_black_1_kew9lk","air_force_1_black_2_tgssdj","air_force_1_black_3_ls4xuj","air_force_1_black_4_ic6eyx"],
    "reebok":          ["rebook_classic_black_and_white_shoe_ebfppx"],
    "840 g6 touch":    ["hp_elitebook_g6_touch_screen1_mna3iv","hp_elitebook_g6_touch_screen2_ibzexh","hp_elitebook_g6_touch_screen3_icimz2"],
    "840 g6":          ["elitebook_840_g6_cnmyyn"],
    "840 g7":          ["hp_elitebook_840_g7_ng3uni"],
    "x1 carbon":       ["lenovo_x1_carbon_gen_9_qbfet7","lenovo_x1_carbon_gen_9_2_rwzmto"],
    "l490":            ["lenovo_thinkpad_l490_ehlkxv"],
    "calculator":      ["scientific_calculator_sovyri"],
    "stand":           ["smart_phone_stand1_kthve1","smart_phone_stand2_rbu8tu","smart_phone_stand3_ius53w","smart_phone_stand4_g0sxhf"],
};

const PRODUCT_DETAILS = {
    "air force white": {
        description: "An icon that never goes out of style. The Nike Air Force 1 in all-white features genuine leather construction, Air cushioning for cloud-like comfort, and a clean silhouette that elevates any outfit. Whether it's jeans, joggers, or a kaftan — these go with everything. Comes with box. One pair and you'll understand why this shoe has been a classic for over 40 years.",
        rating: 4.8, ratingCount: 31,
        reviews: [
            { name: "Kwame Asante", rating: 5, comment: "Clean clean clean. Got compliments every single day. The leather quality is top notch — doesn't crease easily." },
            { name: "Ama Owusu", rating: 5, comment: "I've bought fake AF1s before. This one is clearly legit. The sole is heavy and the leather is thick. Worth every pesewa." },
            { name: "Kofi Mensah", rating: 4, comment: "Comfortable from day one, no break-in needed. Looks exactly like the photos. Will definitely order again." },
            { name: "Akosua Boateng", rating: 5, comment: "Bought as a gift for my boyfriend. He hasn't worn anything else since. Packaging was also very nice." },
            { name: "Yaw Darko", rating: 5, comment: "Fits true to size. Ordered a 43 and it was perfect. The all-white is cleaner in person than in pictures." },
        ]
    },
    "air force black": {
        description: "The Nike Air Force 1 in triple black — sleek, bold, and impossible to ignore. Same iconic Air cushioning and premium leather build as the original, wrapped in a clean all-black colourway that pairs effortlessly with any look. Whether you're hitting the street or walking into a meeting, these shoes do the talking. Comes with box. Zero compromise on style or comfort.",
        rating: 4.7, ratingCount: 27,
        reviews: [
            { name: "Abena Osei", rating: 5, comment: "The triple black colourway is fire. Goes with every outfit I own. Fits perfectly and the quality is real." },
            { name: "Kweku Frimpong", rating: 4, comment: "Solid build. The sole is heavy and doesn't feel cheap. Very happy I ordered these." },
            { name: "Efua Acheampong", rating: 5, comment: "Ordered for my son and he literally hasn't taken them off. Excellent product, fast delivery." },
            { name: "Nana Addo", rating: 5, comment: "Legit pair. The black is even cleaner in person. Would recommend to anyone without hesitation." },
            { name: "Adwoa Sarpong", rating: 4, comment: "Comfortable immediately, no break-in. The ankle padding is great. Very satisfied with this purchase." },
        ]
    },
    "reebok": {
        description: "A sneaker that has stood the test of time. The Reebok Classic in black and white features a premium leather upper, low-cut silhouette for freedom of movement, and a cushioned sole that keeps you comfortable all day. The two-tone colourway is sharp enough to wear to church and casual enough for the street. Understated, clean, and effortlessly stylish.",
        rating: 4.6, ratingCount: 19,
        reviews: [
            { name: "Kwabena Amoah", rating: 5, comment: "Timeless design. The quality is excellent and incredibly comfortable for long hours of wear." },
            { name: "Adjoa Ansah", rating: 4, comment: "Very clean look. The black and white combo is sharp. Fits true to size." },
            { name: "Kojo Appiah", rating: 5, comment: "Been searching for Reebok Classics for a while. So happy I found these. Proper quality." },
            { name: "Abena Twum", rating: 5, comment: "Bought for my husband. He's been wearing them every weekend. Excellent purchase." },
            { name: "Kwame Agyei", rating: 4, comment: "Good shoe, clean design, comfortable sole. Would buy again without thinking twice." },
        ]
    },
    "840 g6 touch": {
        description: "Touch the screen. Open apps in seconds. Run three things at once — no lag, no slowdown. The HP EliteBook 840 G6 Touch packs Intel Core i7 8th Gen, 16GB RAM, fast SSD storage, and a Full HD touch display into a slim, military-grade chassis. Fingerprint login, backlit keyboard, and all-day battery make it built for people who work hard. Windows 11 Pro ready. This is the laptop that keeps up with you.",
        rating: 4.7, ratingCount: 22,
        reviews: [
            { name: "Kofi Agyeman", rating: 5, comment: "Boots in seconds. Runs everything I throw at it. The touch screen is very responsive. Worth every cedi." },
            { name: "Ama Serwaa", rating: 5, comment: "Use it daily for accounting and Zoom calls. Zero complaints. Battery life is genuinely impressive." },
            { name: "Kwame Osei-Bonsu", rating: 4, comment: "Fast, reliable, and the screen is very clear. Keyboard is comfortable for long work sessions." },
            { name: "Akosua Darko", rating: 5, comment: "Bought for my son at university. He's thriving — handles coding and design work with no stress." },
            { name: "Yaw Frimpong", rating: 5, comment: "Lightweight, powerful, premium feel. Fingerprint reader works perfectly every time." },
        ]
    },
    "840 g6": {
        description: "Fast. Reliable. Built to last. The HP EliteBook 840 G6 is a business-grade laptop engineered for professionals and serious students. Intel Core i7 8th Gen processor, 16GB RAM, and NVMe SSD deliver speed that's immediately noticeable. MIL-SPEC tested chassis, fingerprint reader, HP Sure Start BIOS protection, and a crisp Full HD display. This is not just a laptop — it's a tool that earns its keep every single day.",
        rating: 4.6, ratingCount: 18,
        reviews: [
            { name: "Nana Asante", rating: 5, comment: "Excellent machine. Fast, reliable, the build quality is top tier. Handles my data work without any issues." },
            { name: "Efua Mensah", rating: 4, comment: "Boots in seconds, runs heavy software without lagging. Good machine for the price." },
            { name: "Kweku Boateng", rating: 5, comment: "My colleagues keep asking me about this laptop. Looks professional and performs even better." },
            { name: "Abena Appiah", rating: 5, comment: "The SSD is a game changer. I forgot what it felt like to wait for a laptop to load." },
            { name: "Kojo Darko", rating: 4, comment: "Solid and dependable. Comfortable keyboard for long sessions. Would recommend." },
        ]
    },
    "840 g7": {
        description: "The EliteBook just got better. The HP EliteBook 840 G7 runs on Intel's 10th Gen Core i7, delivering a performance leap you'll feel instantly. Up to 32GB RAM, NVMe SSD, Wi-Fi 6, Thunderbolt 3, and 10+ hours of battery life — all in the same slim, durable chassis you trust. This is the laptop for people who can't afford to slow down. Whether you're on a deadline, on a plane, or in a board meeting — the G7 delivers.",
        rating: 4.9, ratingCount: 14,
        reviews: [
            { name: "Kwame Sarpong", rating: 5, comment: "Best laptop I've owned. The 10th Gen speed is a real step up. Screen is gorgeous and battery is outstanding." },
            { name: "Adwoa Boateng", rating: 5, comment: "I'm a developer — runs my IDE, Docker, and 15 browser tabs without even getting warm. Highly recommend." },
            { name: "Kofi Amoah", rating: 5, comment: "Premium feel, premium performance. Battery lasts my entire workday. Best investment of the year." },
            { name: "Ama Frimpong", rating: 4, comment: "Very fast and lightweight. The keyboard feels great and fingerprint scanner is quick and accurate." },
            { name: "Yaw Ansah", rating: 5, comment: "Our whole team upgraded to G7s. Wi-Fi 6 makes video calls crystal clear. No regrets." },
        ]
    },
    "x1 carbon": {
        description: "At just 1.13kg, you'll forget it's in your bag — until you open it. The Lenovo ThinkPad X1 Carbon Gen 9 is built for people who want the best: Intel Core i7 11th Gen, 16GB RAM, blazing NVMe SSD, and a 2K IPS display that makes everything look stunning. The ThinkPad keyboard is legendary for a reason. Thunderbolt 4, Wi-Fi 6E, military-grade durability. This is not a compromise machine. It's the one you buy when you're done settling.",
        rating: 4.9, ratingCount: 11,
        reviews: [
            { name: "Kwabena Osei", rating: 5, comment: "In a league of its own. So light I forget it's in my bag. The 2K display is absolutely beautiful." },
            { name: "Adjoa Mensah", rating: 5, comment: "I travel constantly for work. Light, durable, and the battery easily lasts a full day of meetings." },
            { name: "Kojo Asante", rating: 5, comment: "The ThinkPad keyboard is everything they say. I type faster on this than anything else I've used." },
            { name: "Abena Serwaa", rating: 4, comment: "Premium product, premium experience. Fast, quiet, beautiful build. Fingerprint reader unlocks instantly." },
            { name: "Kwame Twum", rating: 5, comment: "My whole IT team agrees — best laptop we've used. The performance-to-weight ratio is unmatched." },
        ]
    },
    "l490": {
        description: "Not flashy. Just works. The Lenovo ThinkPad L490 is the dependable workhorse for everyday business use. Intel Core i5/i7, fast SSD, 14-inch FHD display, and the iconic TrackPoint navigation in ThinkPad's indestructible chassis. USB-C charging, optional 4G LTE, and enterprise-grade security built in. If you need a machine that shows up every day without drama — this is it.",
        rating: 4.5, ratingCount: 16,
        reviews: [
            { name: "Nana Acheampong", rating: 4, comment: "Solid everyday machine. ThinkPad build quality is always excellent. The SSD makes it feel very fast." },
            { name: "Efua Amoah", rating: 5, comment: "Runs Excel, Teams, and QuickBooks at the same time without any issues. Great for office work." },
            { name: "Kweku Osei", rating: 4, comment: "Good value. Comfortable keyboard and a reliable machine. Great for office and field use." },
            { name: "Akosua Ansah", rating: 5, comment: "My fourth ThinkPad — they keep getting better. L490 is sturdy, fast, and dependable." },
            { name: "Yaw Appiah", rating: 4, comment: "Does everything I need without complaints. ThinkPad never lets you down." },
        ]
    },
    "calculator": {
        description: "From basic arithmetic to matrix operations — this scientific calculator handles it all. Over 200 built-in functions, 2-line display, fraction calculations, regression analysis, and solar + battery power so it never dies on you. Approved for WASSCE, BECE, and most university exams in Ghana. Whether you're a student or a professional, this is the one calculator you'll rely on for years.",
        rating: 4.7, ratingCount: 34,
        reviews: [
            { name: "Kwame Asante Junior", rating: 5, comment: "Perfect for my engineering course. Does every function I need. Battery life is incredible." },
            { name: "Ama Owusu", rating: 5, comment: "My daughter uses it for A-Level maths. Easy to use and very accurate. She loves it." },
            { name: "Kofi Darko", rating: 4, comment: "Does everything the teacher requires. Excellent value for money." },
            { name: "Akosua Frimpong", rating: 5, comment: "Bought for my son's WASSCE prep. Works great. All functions work perfectly." },
            { name: "Yaw Mensah", rating: 5, comment: "Clear display, easy to press buttons, does all scientific functions. Very satisfied." },
        ]
    },
    "stand": {
        description: "Hands-free just got this easy. This adjustable smartphone stand sits stable on any desk, adjusts to your perfect viewing angle, and folds flat to fit in your pocket. Anti-slip base keeps it from moving, and soft silicone arms protect your screen. Great for video calls, following recipes, watching content, or just keeping your phone within sight without holding it. Works with any phone. Small price, big convenience.",
        rating: 4.5, ratingCount: 42,
        reviews: [
            { name: "Abena Boateng", rating: 5, comment: "Small but very useful. I use it on my desk for video calls. Very sturdy and the angle adjustment is smooth." },
            { name: "Kweku Agyei", rating: 4, comment: "Good stand for the price. Holds my phone securely and doesn't slide. Happy with this." },
            { name: "Efua Sarpong", rating: 5, comment: "Bought three — kitchen, office, bedroom. Works perfectly in all locations." },
            { name: "Nana Asante", rating: 4, comment: "Simple, functional, cheap. Does exactly what it says. Great value." },
            { name: "Adwoa Mensah", rating: 5, comment: "The foldable design is very convenient. Fits in my bag. Perfect for working from anywhere." },
        ]
    },
};

function getKey(name) {
    const n = name.toLowerCase();
    if (n.includes("air force") && (n.includes("white") || n.includes("w "))) return "air force white";
    if (n.includes("air force") && (n.includes("black") || n.includes("b "))) return "air force black";
    if (n.includes("air force")) return "air force white";
    if (n.includes("reebok")) return "reebok";
    if (n.includes("840") && n.includes("touch")) return "840 g6 touch";
    if (n.includes("840") && n.includes("g7")) return "840 g7";
    if (n.includes("840") && n.includes("g6")) return "840 g6";
    if (n.includes("x1") || n.includes("carbon")) return "x1 carbon";
    if (n.includes("l490")) return "l490";
    if (n.includes("calculator")) return "calculator";
    if (n.includes("stand") || n.includes("phone stand")) return "stand";
    return null;
}

async function main() {
    const snap = await db.collection("products").get();
    let updated = 0, skipped = 0;

    for (const doc of snap.docs) {
        const p = doc.data();
        const key = getKey(p.name);

        if (!key) {
            console.log(`⚠  Skipping "${p.name}" — no match`);
            skipped++;
            continue;
        }

        const images = IMAGE_MAP[key].map(CDN);
        const details = PRODUCT_DETAILS[key];

        await doc.ref.update({
            images,
            description: details.description,
            rating: details.rating,
            ratingCount: details.ratingCount,
        });

        // Replace reviews subcollection
        const reviewsRef = doc.ref.collection("reviews");
        const existing = await reviewsRef.get();
        for (const r of existing.docs) await r.ref.delete();

        for (const review of details.reviews) {
            await reviewsRef.add({
                userName: review.name,
                rating: review.rating,
                comment: review.comment,
                createdAt: new Date(Date.now() - Math.floor(Math.random() * 25 + 2) * 86400000).toISOString(),
                helpful: Math.floor(Math.random() * 18),
            });
        }

        console.log(`✓  "${p.name}" → key: "${key}" | ${images.length} images | rating: ${details.rating}`);
        updated++;
    }

    console.log(`\nDone. Updated: ${updated}  Skipped: ${skipped}`);
    process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
