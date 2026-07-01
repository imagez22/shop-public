import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const sa = require('./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json');
initializeApp({ credential: cert(sa) });
const db = getFirestore();

const C = 'https://res.cloudinary.com/dra1dqapd/image/upload/f_auto,q_auto';
const img = (id) => `${C}/${id}`;

// ── Products ──────────────────────────────────────────────────────────────────

const products = [

  // LAPTOPS
  { name: 'HP EliteBook 840 G6', price: 4000, brand: 'HP', categoryId: '1', subCategoryId: '1-2', isBestseller: true,
    description: 'Business-class laptop with Intel Core i5, 8GB RAM, 256GB SSD. Slim, secure and built for all-day work.',
    images: [img('elitebook_840_g6_cnmyyn')] },

  { name: 'HP EliteBook 840 G7', price: 5000, brand: 'HP', categoryId: '1', subCategoryId: '1-2', isBestseller: false,
    description: '10th Gen Intel Core i5 with enhanced security, faster performance and all-day battery. Premium business laptop.',
    images: [img('hp_elitebook_840_g7_ng3uni')] },

  { name: 'HP EliteBook 840 G6 Touch Screen', price: 5000, brand: 'HP', categoryId: '1', subCategoryId: '1-2', isBestseller: false,
    description: 'Touch-enabled EliteBook 840 G6. Everything you love about the G6 with a responsive touchscreen display.',
    images: [img('hp_elitebook_g6_touch_screen1_mna3iv'), img('hp_elitebook_g6_touch_screen2_ibzexh'), img('hp_elitebook_g6_touch_screen3_icimz2')] },

  { name: 'Lenovo ThinkPad L490', price: 3000, brand: 'Lenovo', categoryId: '1', subCategoryId: '1-2', isBestseller: false,
    description: 'Reliable ThinkPad with Intel Core i5, 8GB RAM, 256GB SSD. Durable, dependable, great for everyday business use.',
    images: [img('lenovo_thinkpad_l490_ehlkxv')] },

  { name: 'Lenovo X1 Carbon Gen 9', price: 5500, brand: 'Lenovo', categoryId: '1', subCategoryId: '1-2', isBestseller: true,
    description: 'Ultra-lightweight premium laptop with 11th Gen Intel Core, vibrant 14" display and exceptional battery life.',
    images: [img('lenovo_x1_carbon_gen_9_qbfet7'), img('lenovo_x1_carbon_gen_9_2_rwzmto')] },

  // SHOES
  { name: 'Nike Air Force 1 Black (With Box)', price: 260, brand: 'Nike', categoryId: '2', subCategoryId: '2-4', isBestseller: true,
    description: 'Classic Nike Air Force 1 in all-black. Iconic streetwear silhouette. Comes with original box.',
    images: [img('air_force_1_black_1_kew9lk'), img('air_force_1_black_2_tgssdj'), img('air_force_1_black_3_ls4xuj'), img('air_force_1_black_4_ic6eyx')] },

  { name: 'Nike Air Force 1 White (With Box)', price: 260, brand: 'Nike', categoryId: '2', subCategoryId: '2-4', isBestseller: true,
    description: 'The clean all-white Nike Air Force 1. Timeless and versatile. Comes with original box.',
    images: [img('air_force_1_white1_cy4uzf'), img('air_force_1_white2_xxqiyc'), img('air_force_1_white3_hd5ktx'), img('air_force_1_white4_mssdri')] },

  // MEN — multi-image single products
  { name: 'Soldier Camo Long Sleeve', price: 400, brand: 'DWENS', categoryId: '2', subCategoryId: '2-1', isBestseller: false,
    description: 'Bold military camo long sleeve shirt. Heavy cotton, relaxed fit. A must-have streetwear statement.',
    images: [img('soldier_camo_long_sleeve1_oppxtf'), img('soldier_camo_long_sleeve2_xzukmm'), img('soldier_camo_long_sleeve3_rke2hi')] },

  { name: 'Soldier Jeans', price: 400, brand: 'DWENS', categoryId: '2', subCategoryId: '2-1', isBestseller: false,
    description: 'Military-inspired rugged denim with a straight cut. Durable and versatile for everyday wear.',
    images: [img('soldier_jeans_jzfc46')] },

  { name: 'Top & Down Track Fit', price: 750, brand: 'DWENS', categoryId: '2', subCategoryId: '2-1', isBestseller: true,
    description: 'Complete matching tracksuit — top and pants included. Comfortable, stylish and ready for sport or casual wear.',
    images: [img('top_and_down_track_fit1_nev9nm'), img('top_and_down_track_fit2_nyyglb')] },

  { name: 'Sweater', price: 400, brand: 'DWENS', categoryId: '2', subCategoryId: '2-1', isBestseller: false,
    description: 'Warm, comfortable sweater with a clean look. Great layering piece for cooler evenings.',
    images: [img('sweaters1_dinjgt'), img('sweaters2_zfuw2y')] },

  { name: 'Soldier Camo Shorts', price: 250, brand: 'DWENS', categoryId: '2', subCategoryId: '2-1', isBestseller: false,
    description: 'Military camo shorts. Lightweight, breathable and comfortable. Perfect for warm weather.',
    images: [img('cam_soldier_shorts1_qvzfge'), img('cam_soldier_shorts2_yyb0sy')] },

  { name: 'Male Camo Shorts', price: 250, brand: 'DWENS', categoryId: '2', subCategoryId: '2-1', isBestseller: false,
    description: 'Camo print shorts with a relaxed fit. Great for casual outings and outdoor activities.',
    images: [img('camo_short_male1_a0mp6n'), img('camo_short_male2_qte5mi'), img('camo_short_male3_fn7krx'), img('camo_short_male4_psjfws')] },

  // WOMEN
  { name: 'Female Camo Shorts', price: 250, brand: 'DWENS', categoryId: '2', subCategoryId: '2-2', isBestseller: false,
    description: 'Camo print shorts for women. Lightweight, stylish and perfect for casual wear.',
    images: [img('F_camo_shorts1_s1j4wk'), img('F_camo_shorts2_kh9iet')] },

  { name: 'Female Jeans Shorts', price: 300, brand: 'DWENS', categoryId: '2', subCategoryId: '2-2', isBestseller: false,
    description: 'Trendy denim shorts for women. Comfortable and versatile for warm weather outings.',
    images: [img('female_jeans_short1_deedh8'), img('female_jeans_short2_cav1rw'), img('female_jeans_short3_td6tx1')] },
];

// Round Neck Shirts — 14 separate styles
const rnShirts = { 1:'per5sf',2:'cxkozw',3:'vyms1k',4:'if8ked',5:'maa7h8',6:'c3czh6',7:'gdejmi',8:'abewrh',9:'slv36p',10:'qied6q',11:'fqbylm',12:'ilzcve',13:'fjcase',14:'tshbjt' };
for (const [n, s] of Object.entries(rnShirts)) {
    products.push({ name: 'Round Neck Shirt', price: 300, brand: 'DWENS', categoryId: '2', subCategoryId: '2-1', isBestseller: Number(n) <= 3,
        description: 'Classic round neck shirt in a great colourway. Soft cotton blend, comfortable for everyday wear.',
        images: [img(`round_neck_shirt${n}_${s}`)] });
}

// Track Pants — 5 styles (no trackpant2)
const trackPants = { 1:'qve7jk',3:'hnsilq',4:'gncwkw',5:'wclxjr',6:'h2vu16' };
for (const [n, s] of Object.entries(trackPants)) {
    products.push({ name: 'Track Pants', price: 350, brand: 'DWENS', categoryId: '2', subCategoryId: '2-1', isBestseller: false,
        description: 'Comfortable track pants with elastic waist and side pockets. Great for workouts or casual wear.',
        images: [img(`trackpant${n}_${s}`)] });
}

// Male Jeans — 5 styles
const maleJeans = { 1:'zwymnv',2:'eiv2va',3:'bnikln',4:'vl0kpx',5:'x8ml7q' };
for (const [n, s] of Object.entries(maleJeans)) {
    products.push({ name: 'Male Jeans', price: 450, brand: 'DWENS', categoryId: '2', subCategoryId: '2-1', isBestseller: false,
        description: 'Stylish straight-cut denim jeans. Durable fabric with a comfortable, flattering fit.',
        images: [img(`male_jeans${n}_${s}`)] });
}

// Female Jeans — 4 styles
const femaleJeans = [
    { id: 'female_jeans1_nli72x' }, { id: 'female_jeans2_bet7ev' },
    { id: 'female_jeans3_uzxqca' }, { id: 'female_jeans_ednxzs' },
];
for (const { id } of femaleJeans) {
    products.push({ name: 'Female Jeans', price: 350, brand: 'DWENS', categoryId: '2', subCategoryId: '2-2', isBestseller: false,
        description: 'Stylish fitted denim jeans for women. Comfortable stretch fabric with a flattering cut.',
        images: [img(id)] });
}

// Baseball Caps — 31 styles
const capSuffixes = { 1:'cj43kx',2:'ityk7q',3:'xtmqsu',4:'frdxts',5:'b3wgtt',6:'lu6rnq',7:'fnijhx',8:'g1u6vk',9:'g3kc3d',10:'l0ubsw',11:'jeij20',12:'ic3l6j',13:'r40og8',14:'zhn90d',15:'tfrbnf',16:'xdcaaq',17:'jtknte',18:'xdovel',19:'iqjq88',20:'feiolm',21:'ceeaec',22:'ujlwi5',23:'c22wf7',24:'alqcef',25:'rc2k9v',26:'ccfyhi',27:'vzb2cy',28:'vdp35s',29:'lrqp45',30:'be6iu7',31:'k7lzcn' };
for (const [n, s] of Object.entries(capSuffixes)) {
    products.push({ name: 'Baseball Cap', price: 90, brand: 'DWENS', categoryId: '2', subCategoryId: '2-4', isBestseller: false,
        description: 'Stylish baseball cap. Adjustable strap, fits all sizes. Great for sun protection and street style.',
        images: [img(`base_ball_caps${n}_${s}`)] });
}

// ── Review data ───────────────────────────────────────────────────────────────

const reviewers = [
    'Kwame Mensah','Ama Asante','Kofi Boateng','Akosua Darko','Yaw Owusu',
    'Adwoa Frimpong','Kweku Amoah','Abena Osei','Nana Sarpong','Efua Tetteh',
    'Kojo Appiah','Abena Kusi','Kwabena Antwi','Ama Bonsu','Nii Lamptey',
    'Adjoa Quartey','Kobby Asiedu','Maame Agyemang','Akua Asiedu','Kofi Duah',
    'Esi Mensah','Yaw Amponsah','Adjoa Bediako','Nana Ama Asante','Fiifi Osei',
    'Abena Gyamfi','Kweku Boateng','Ama Poku','Paa Kwesi','Nii Ayi Tagoe',
];

const reviewPools = {
    laptop: [
        [5, 'Works perfectly, fast and smooth. Worth every pesewa.'],
        [5, 'Excellent condition. Boots up quickly and handles everything I throw at it.'],
        [4, 'Great laptop for the price. Very happy with the purchase.'],
        [5, 'Delivered on time and works like new. Highly recommend DWENS.'],
        [4, 'Good performance, battery lasts all day. Solid buy.'],
        [5, 'Perfect for work. Fast processor, clean display. No complaints.'],
        [3, 'Works fine but took a little longer to arrive than expected.'],
        [4, 'Great value. Would definitely recommend to anyone looking for a reliable laptop.'],
    ],
    shoes: [
        [5, 'Love these! Comfortable and they look fresh. Box was included as stated.'],
        [5, 'Exactly as described. Came with the box. Very satisfied.'],
        [4, 'Great quality sneakers. Gets lots of compliments.'],
        [5, 'Fits true to size. Clean look. Will buy the other colour too.'],
        [4, 'Good shoes for the price. Quality feels premium.'],
        [5, 'My favourite pair now. Very comfortable even for long walks.'],
        [3, 'Nice shoes but took a few days to arrive. Still happy with them.'],
    ],
    clothing: [
        [5, 'Love the quality! Fits perfectly and looks exactly as shown.'],
        [5, 'Great material, very comfortable. Will definitely buy more.'],
        [4, 'Fast delivery and exactly what I ordered. Very happy!'],
        [4, 'Good quality for the price. Recommend to everyone.'],
        [5, 'Fits true to size. Gets a lot of compliments when I wear it.'],
        [5, 'Material feels premium. Very comfortable to wear all day.'],
        [3, 'Nice item but sizing runs slightly small. Order a size up.'],
        [4, 'Exactly as described. Will order again from DWENS.'],
        [5, 'Bought this and everyone asked where I got it from. Top quality.'],
        [4, 'Comfortable and stylish. Happy with my purchase.'],
    ],
    caps: [
        [5, 'Sharp looking cap! Fits perfectly and looks exactly as shown.'],
        [4, 'Good quality for the price. Adjustable strap fits all head sizes.'],
        [5, 'Love it! Gets compliments every time I wear it.'],
        [4, 'Nice cap, great stitching. Very happy with it.'],
        [3, 'Decent cap. Good for the price.'],
        [5, 'Solid cap. Blocks sun well and looks clean.'],
    ],
};

function getPool(product) {
    if (product.categoryId === '1') return reviewPools.laptop;
    if (product.name.toLowerCase().includes('air force')) return reviewPools.shoes;
    if (product.name.toLowerCase().includes('cap')) return reviewPools.caps;
    return reviewPools.clothing;
}

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

function makeReviews(productId, product) {
    const pool = shuffle(getPool(product));
    const count = Math.floor(Math.random() * 4) + 4; // 4-7 reviews
    const reviewerList = shuffle(reviewers);
    const reviews = [];
    let totalRating = 0;

    for (let i = 0; i < count; i++) {
        const [rating, comment] = pool[i % pool.length];
        const daysAgo = Math.floor(Math.random() * 60) + 1;
        const date = new Date(Date.now() - daysAgo * 86400000);
        const fakeUid = `user_${Math.random().toString(36).slice(2, 12)}`;
        reviews.push({
            productId,
            userId: fakeUid,
            firebaseUserId: fakeUid,
            userName: reviewerList[i],
            rating,
            comment,
            createdAt: date.toISOString(),
        });
        totalRating += rating;
    }

    const avgRating = Math.round((totalRating / reviews.length) * 10) / 10;
    return { reviews, avgRating, ratingCount: reviews.length };
}

// ── Seed ──────────────────────────────────────────────────────────────────────

async function seed() {
    console.log(`Adding ${products.length} products...`);
    let productCount = 0;
    let reviewCount = 0;

    for (const p of products) {
        const { reviews, avgRating, ratingCount } = makeReviews('PLACEHOLDER', {
            categoryId: p.categoryId, name: p.name,
        });

        const productData = {
            name: p.name,
            price: p.price,
            originalPrice: p.price,
            description: p.description,
            brand: p.brand,
            categoryId: p.categoryId,
            subCategoryId: p.subCategoryId,
            images: p.images,
            inStock: true,
            stockQuantity: Math.floor(Math.random() * 20) + 5,
            rating: avgRating,
            ratingCount,
            isDeal: false,
            isBestseller: p.isBestseller ?? false,
            createdAt: FieldValue.serverTimestamp(),
        };

        const docRef = await db.collection('products').add(productData);
        productCount++;

        // Write reviews with real product ID
        const batch = db.batch();
        for (const r of reviews) {
            const ref = db.collection('reviews').doc();
            batch.set(ref, { ...r, productId: docRef.id });
            reviewCount++;
        }
        await batch.commit();

        process.stdout.write(`\r✅ ${productCount}/${products.length} products, ${reviewCount} reviews`);
    }

    console.log(`\n\nDone! ${productCount} products and ${reviewCount} reviews added.`);
}

seed().catch(err => { console.error('\n❌', err.message); process.exit(1); });
