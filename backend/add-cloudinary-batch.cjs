const admin = require("firebase-admin");
const serviceAccount = require("./shop-5048b-firebase-adminsdk-fbsvc-1ebd202267.json");

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

const CDN = (id) => `https://res.cloudinary.com/dra1dqapd/image/upload/f_auto,q_auto/${id}`;

const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45"];

const products = [
    {
        name: "SATA SSD",
        price: 200,
        categoryId: "1", subCategoryId: "1-4", category: "Electronics", subCategory: "Accessories",
        brand: "Generic",
        description: "Upgrade your PC or laptop with this reliable SATA SSD. Dramatically faster boot times, snappy app launches, and near-silent operation compared to any spinning hard drive. Available in three capacities — pick the size that fits your workflow. Built with durable NAND flash memory and a standard 2.5\" form factor compatible with virtually every desktop and laptop made in the last 15 years. Whether you're editing videos, gaming, or just done waiting on slow load screens, this SSD is the single best upgrade you can make.",
        images: [
            "sata_ssds_varying_sizes_and_prices1_hmujsa",
            "sata_ssds_varying_sizes_and_prices2_vlp5st",
            "sata_ssds_varying_sizes_and_prices3_rldlwa",
            "sata_ssds_varying_sizes_and_prices4_h1rvyj",
            "sata_ssds_varying_sizes_and_prices5_bv8qdn",
        ].map(CDN),
        variants: [
            { label: "128GB", price: 200 },
            { label: "256GB", price: 420 },
            { label: "512GB", price: 750 },
        ],
        rating: 4.7, ratingCount: 89, stockQuantity: 30, isBestseller: true,
        reviews: [
            { userName: "Kwame Asante", rating: 5, comment: "Installed in my old laptop and it feels brand new. Boots in 8 seconds now. Incredible value for money in Ghana." },
            { userName: "Abena Mensah", rating: 5, comment: "Got the 256GB version. Very fast and quiet. My graphic design files load instantly now. Highly recommended!" },
            { userName: "Kofi Boateng", rating: 4, comment: "Solid build, easy to install. The 512GB gives me all the space I need for my work files and movies." },
            { userName: "Ama Owusu", rating: 5, comment: "Best upgrade for my aging HP laptop. No more waiting. Worth every pesewa." },
            { userName: "Yaw Darko", rating: 4, comment: "Fast delivery from DWENS and the drive works perfectly. My laptop no longer sounds like it's struggling." },
        ],
    },
    {
        name: "NVMe SSD Stick",
        price: 250,
        categoryId: "1", subCategoryId: "1-4", category: "Electronics", subCategory: "Accessories",
        brand: "Generic",
        description: "The NVMe SSD is the next generation of storage — several times faster than a standard SATA SSD. This compact M.2 stick plugs directly into your motherboard's NVMe slot for blistering read and write speeds. Perfect for gaming PCs, video editing workstations, and modern ultrabooks. Dramatically reduces game load times, handles 4K video editing without stuttering, and makes your entire system feel significantly more responsive. If your machine supports NVMe, there's no reason to settle for anything slower.",
        images: [
            "nvme_ssd_stick_variable_storage_size1_se6bvu",
            "nvme_ssd_stick_variable_storage_size2_cfqn9z",
            "nvme_ssd_stick_variable_storage_size3_w78nvg",
        ].map(CDN),
        variants: [
            { label: "128GB", price: 250 },
            { label: "256GB", price: 470 },
            { label: "512GB", price: 800 },
        ],
        rating: 4.8, ratingCount: 62, stockQuantity: 25, isBestseller: true,
        reviews: [
            { userName: "Nana Adjei", rating: 5, comment: "My PC went from 40-second boot to under 8. This thing is blazing fast. Worth the premium over SATA." },
            { userName: "Akosua Frimpong", rating: 5, comment: "Got 256GB for my gaming laptop. GTA V loads in seconds now. I didn't believe the reviews until I tried it myself." },
            { userName: "Ekow Mensah", rating: 5, comment: "Installed the 512GB version for video editing. Premier Pro no longer lags when scrubbing through 4K footage. Brilliant." },
            { userName: "Adjoa Sarpong", rating: 4, comment: "Noticeably faster than my old hard drive. Easy to install if you know where the M.2 slot is on your motherboard." },
            { userName: "Fiifi Barimah", rating: 5, comment: "Bought from DWENS — arrived quickly. Drive works flawlessly. My laptop feels like a completely different machine." },
        ],
    },
    {
        name: "Lenovo ThinkPad T430",
        price: 2700,
        categoryId: "1", subCategoryId: "1-2", category: "Electronics", subCategory: "Laptops",
        brand: "Lenovo",
        description: "The ThinkPad T430 is a legend in business computing — built like a tank, engineered to last, and still formidably capable. Powered by Intel Core i5 (3rd gen) with up to 16GB RAM and upgradeable storage, it handles everyday computing, coding, document work, and light creative tasks without complaint. The iconic TrackPoint, spill-resistant keyboard, and MIL-SPEC durability make this the choice of professionals who want a reliable tool that doesn't quit. Slim, light, and functional — a no-nonsense machine that earns its reputation.",
        images: ["lenovo_thinkpad_t4301_qzgii9"].map(CDN),
        rating: 4.6, ratingCount: 44, stockQuantity: 5,
        reviews: [
            { userName: "Kofi Acheampong", rating: 5, comment: "Running Ubuntu on this for coding. Keyboard is the best I've ever typed on. Battery holds up well too." },
            { userName: "Efua Hanson", rating: 4, comment: "Bought for my daughter at university. Handles MS Office, Zoom, and research perfectly. Very well built laptop." },
            { userName: "Kweku Asiedu", rating: 5, comment: "ThinkPads are legendary for a reason. This T430 is solid, no flex, great display, and the TrackPoint is addictive once you get used to it." },
            { userName: "Adwoa Kuffour", rating: 4, comment: "Great value at this price. Much more reliable than cheap new laptops. I trust it for my accounting work." },
            { userName: "Kojo Ntim", rating: 5, comment: "Excellent condition as described. Upgraded the RAM to 16GB myself — now it flies. DWENS delivered promptly." },
        ],
    },
    {
        name: "Real Madrid Fan Custom Art Jersey",
        price: 250,
        categoryId: "2", subCategoryId: "2-1", category: "Fashion", subCategory: "Men",
        brand: "Real Madrid",
        description: "Show the world which club you belong to. This premium Real Madrid fan custom art jersey features bold, artistic takes on the iconic club crest and colours — no two versions are the same. Made from breathable polyester that keeps you cool whether you're at the stadium, watching at home, or rocking it on the streets of Accra. The printing is vibrant, wash-resistant, and built to last season after season. A collector's piece and statement garment in one.",
        images: [
            "real_madrid_original_fan_custom_art_mode1_fi302g",
            "real_madrid_original_fan_custom_art_mode2_p37skf",
            "real_madrid_original_fan_custom_art_mode3_jyd2v4",
            "real_madrid_original_fan_custom_art_mode4_rnimnj",
            "real_madrid_original_fan_custom_art_mode5_fw5l5a",
        ].map(CDN),
        sizes: ["S", "M", "L", "XL", "XXL"],
        rating: 4.8, ratingCount: 73, stockQuantity: 40, isBestseller: true,
        reviews: [
            { userName: "Kwame Boateng", rating: 5, comment: "Hala Madrid! This jersey is fire. The art design is unique — got so many compliments at the match viewing." },
            { userName: "Ama Asare", rating: 5, comment: "Bought for my husband. He absolutely loves it. The fabric is comfortable and the print hasn't faded after 3 washes." },
            { userName: "Nii Armah", rating: 5, comment: "As a die-hard Madridista this is exactly what I wanted. Bold, proud, and stylish. Size L fits perfectly." },
            { userName: "Abena Tetteh", rating: 4, comment: "Great quality for the price. The custom artwork makes it feel premium. Would buy another design." },
            { userName: "Kojo Asante", rating: 5, comment: "Standing out in a sea of regular jerseys. This custom art version is a conversation starter every time." },
        ],
    },
    {
        name: "Real Madrid Original Plain Home Jersey",
        price: 150,
        categoryId: "2", subCategoryId: "2-1", category: "Fashion", subCategory: "Men",
        brand: "Real Madrid",
        description: "Clean. Classic. Timeless. The Real Madrid original plain home jersey in pure white — the colour of champions. This is the authentic design worn by legends, now available for fans who appreciate the classic look over the flashy. Lightweight, breathable fabric ensures all-day comfort whether you're watching El Clasico, playing five-a-side with friends, or just repping Los Blancos in style. A wardrobe essential for any football fan.",
        images: [
            "real_madrid_jersey_original_plain_home1_eag1xi",
            "real_madrid_jersey_original_plain_home2_b3go6p",
            "real_madrid_jersey_original_plain_home3_mqmjtx",
        ].map(CDN),
        sizes: ["S", "M", "L", "XL", "XXL"],
        rating: 4.7, ratingCount: 58, stockQuantity: 50,
        reviews: [
            { userName: "Kwabena Frimpong", rating: 5, comment: "Clean, crisp white. This is what a Real Madrid jersey should look like. Bought for the La Liga season." },
            { userName: "Efua Nkrumah", rating: 5, comment: "Perfect fit, great fabric, and the colour is pure white not off-white. Very happy with this purchase." },
            { userName: "Yaw Osei", rating: 4, comment: "Looks great on. The stitching is quality and it breathes well during matches. Good value at GH₵150." },
            { userName: "Akua Bonsu", rating: 5, comment: "Bought for my son. He's been wearing it non-stop. Washes well and keeps its shape. Highly recommend." },
            { userName: "Kofi Dankwa", rating: 4, comment: "Simple and elegant. No gimmicks, just the classic white jersey every Madridista needs in their wardrobe." },
        ],
    },
    {
        name: "Messi Custom Name Jersey",
        price: 333,
        categoryId: "2", subCategoryId: "2-1", category: "Fashion", subCategory: "Men",
        brand: "Adidas",
        description: "Wear the GOAT's name with pride. This Messi custom name jersey is a tribute to the greatest footballer to ever grace the pitch — personalised, premium, and absolutely stunning. Whether you're an Inter Miami fan or a lifetime FCB supporter who'll never forget the magic he created, this jersey is a collector's item and a statement. Comfortable, breathable, and printed with vivid, wash-resistant ink. Own a piece of football history.",
        images: ["messi_custom_name_jersey2_uqsvwy"].map(CDN),
        sizes: ["S", "M", "L", "XL", "XXL"],
        rating: 4.9, ratingCount: 41, stockQuantity: 20,
        reviews: [
            { userName: "Ato Mensah", rating: 5, comment: "Goat jersey for the GOAT himself. Print quality is amazing. Worth every cedi." },
            { userName: "Abena Quayson", rating: 5, comment: "My Messi-obsessed brother lost his mind when he opened this. Perfect gift. The personalisation looks fantastic." },
            { userName: "Emmanuel Asare", rating: 5, comment: "Premium quality, the name and number are crisp. Gets attention everywhere I go. 10/10." },
            { userName: "Adwoa Boahen", rating: 5, comment: "Bought as a birthday gift. The recipient was overjoyed. Looks even better in person than in the photos." },
            { userName: "Kweku Ofori", rating: 4, comment: "Really nice jersey. The colours are vibrant and the fabric is comfortable. A must for any Messi fan." },
        ],
    },
    {
        name: "Puma Fenty Black",
        price: 270,
        categoryId: "2", subCategoryId: "2-5", category: "Fashion", subCategory: "Shoes",
        brand: "Puma",
        description: "The Puma Fenty — Rihanna's iconic collab with Puma reimagined in sleek all-black. These shoes are a cultural statement as much as they are footwear. The chunky sole adds height and attitude, the premium materials feel luxurious underfoot, and the all-black colourway goes with literally everything. From casual street looks to bold fashion statements, these shoes anchor any outfit. Limited stock — don't sleep on these.",
        images: [
            "puma_fenty_black_varying_sizes1_jlk90q",
            "puma_fenty_black_varying_sizes2_idklnr",
            "puma_fenty_black_varying_sizes3_hycyq6",
            "puma_fenty_black_varying_sizes4_whk7n6",
        ].map(CDN),
        sizes: SHOE_SIZES,
        colors: ["Black"],
        rating: 4.8, ratingCount: 55, stockQuantity: 30, isBestseller: true,
        reviews: [
            { userName: "Ama Serwaa", rating: 5, comment: "These are absolutely gorgeous. The all-black finish is clean and the sole is super comfortable. Got size 40 — perfect fit." },
            { userName: "Adjoa Agyemang", rating: 5, comment: "Rihanna knew what she was doing. These shoes are premium in every way. So many compliments since I got them." },
            { userName: "Nana Osei", rating: 4, comment: "Looks exactly like the photos. The chunky sole makes you feel tall and powerful. Highly recommend." },
            { userName: "Akosua Darko", rating: 5, comment: "Bought for my girlfriend. She was screaming when she opened the box. Perfect size 39. These are stunning." },
            { userName: "Fiifi Mensah", rating: 5, comment: "Premium feel, premium look. This is what fashion footwear should be. Fast delivery from DWENS too." },
        ],
    },
    {
        name: "Nike Air Huarache All Black",
        price: 245,
        categoryId: "2", subCategoryId: "2-5", category: "Fashion", subCategory: "Shoes",
        brand: "Nike",
        description: "The Nike Air Huarache is a shoe that transcends trends. Originally released in 1991, it remains one of the most distinctive silhouettes in sneaker history — and the all-black colourway is its most versatile form. Neoprene sock-like inner sleeve wraps your foot in a second-skin fit while the Air unit in the heel cushions every step. Whether you're walking Osu Oxford Street or heading to a casual event, these Huaraches keep you looking sharp and feeling comfortable all day.",
        images: [
            "nike_air_haurache_shoe_black_for_slight_modes_different_sizes1_osqtgl",
            "nike_air_haurache_shoe_black_for_slight_modes_different_sizes2_lj2p2f",
            "nike_air_haurache_shoe_black_for_slight_modes_different_sizes3_p1wtzo",
            "nike_air_haurache_shoe_black_for_slight_modes_different_sizes4_p7etu9",
        ].map(CDN),
        sizes: SHOE_SIZES,
        colors: ["Black"],
        rating: 4.7, ratingCount: 67, stockQuantity: 35,
        reviews: [
            { userName: "Kwame Tetteh", rating: 5, comment: "Classic Huarache in all black. Fits like a glove, looks incredible. One of the best shoes I've ever owned." },
            { userName: "Adwoa Kumah", rating: 5, comment: "Bought size 41 and it's perfect. The neoprene inner makes it so comfortable. Wore it all day without a single blister." },
            { userName: "Kojo Antwi", rating: 4, comment: "Iconic silhouette, clean execution. The all-black is so versatile — I wear it with jeans, shorts, everything." },
            { userName: "Abena Opoku", rating: 5, comment: "These are the real deal. Premium build quality, proper Nike cushioning, and they look even better in person." },
            { userName: "Yaw Amoah", rating: 5, comment: "Got compliments the very first day I wore them. Nike never misses with the Huarache. Love these." },
        ],
    },
    {
        name: "Nike Air Huarache Black & White",
        price: 246,
        categoryId: "2", subCategoryId: "2-5", category: "Fashion", subCategory: "Shoes",
        brand: "Nike",
        description: "The black and white Nike Air Huarache — the colourway that started a streetwear movement. The sharp contrast between the jet-black upper and crisp white sole makes this one of the most eye-catching shoes in any crowd. The signature neoprene inner sleeve and Air cushioning deliver comfort that lasts all day. These are the shoes you wear when you want people to notice your feet — bold, clean, and impossibly cool.",
        images: [
            "nike_air_haurache_black_mixed_color_black_and_white_different_sizes1_rnxogu",
            "nike_air_haurache_black_mixed_color_black_and_white_different_sizes2_yhxxql",
            "nike_air_haurache_black_mixed_color_black_and_white_different_sizes3_djmpf4",
            "nike_air_haurache_black_mixed_color_black_and_white_different_sizes4_z4fasd",
            "nike_air_haurache_black_mixed_color_black_and_white_different_sizes5_if5p1n",
        ].map(CDN),
        sizes: SHOE_SIZES,
        colors: ["Black", "White"],
        rating: 4.8, ratingCount: 49, stockQuantity: 30,
        reviews: [
            { userName: "Nii Lartey", rating: 5, comment: "The black and white contrast on these is insane. Clean, bold, and fits perfectly. My new favourite shoes." },
            { userName: "Ama Boateng", rating: 5, comment: "I was torn between all-black and this colourway. Went with black & white and zero regrets. Stunning shoes." },
            { userName: "Ekow Quartey", rating: 5, comment: "Fresh out the box these look incredible. The white sole stays clean longer than I expected too." },
            { userName: "Adjoa Nyarko", rating: 4, comment: "Great shoe, great fit. The colourway is even more striking in person than in photos. Very happy." },
            { userName: "Kwabena Owusu", rating: 5, comment: "Nike Air Huarache never disappoints. This B&W version is especially clean. Got multiple compliments on day one." },
        ],
    },
    {
        name: "Classic Soccer Ball (Size 5)",
        price: 230,
        categoryId: "3", subCategoryId: "", category: "Home", subCategory: "",
        brand: "Classic",
        description: "Every great game starts with a great ball. This classic soccer ball in the iconic black-and-white panel design is built for serious play — regulation size 5, durable outer casing that handles rough pitches, and consistent bounce for accurate passes and shots. Whether you're training with your club, playing five-a-side with friends, or teaching your kids the beautiful game, this ball delivers. Tough, reliable, and true — just like the game itself.",
        images: [
            "original_soccer_ball_classic_design_size_51_bvtv41",
            "original_soccer_ball_classic_design_size_52_q90wd6",
            "original_soccer_ball_classic_design_size_53_zxjx6d",
            "original_soccer_ball_classic_design_size_54_bwrmlh",
        ].map(CDN),
        rating: 4.6, ratingCount: 38, stockQuantity: 60,
        reviews: [
            { userName: "Kofi Asante", rating: 5, comment: "Classic look, great feel. Holds air perfectly after weeks of regular use. Best value for a quality ball in Ghana." },
            { userName: "Kweku Amponsah", rating: 4, comment: "Good ball for training. The panels are well stitched and the bounce is consistent on grass and concrete." },
            { userName: "Aba Mensah", rating: 5, comment: "Bought for my son's football club. All the kids love it. Durable and keeps its shape nicely." },
            { userName: "Nana Koomson", rating: 5, comment: "This classic design never goes out of style. Solid, well-built ball at a fair price. Recommended." },
            { userName: "Yaw Asiedu", rating: 4, comment: "Good quality for the price. We've been training with it daily for a month — no signs of wear yet." },
        ],
    },
    {
        name: "NBA Ball Wilson Original",
        price: 280,
        categoryId: "3", subCategoryId: "", category: "Home", subCategory: "",
        brand: "Wilson",
        description: "Wilson is the official ball of the NBA — and this is the real thing. Composite leather exterior gives you that premium court feel straight out of the box without needing a break-in period. Deep channel design for superior grip and control during dribbles, passes, and shots. Deep pebbled texture ensures your fingers lock on whether your hands are dry or slightly sweaty. This is the ball serious ballers train with. If you want to play like the pros, train with what the pros use.",
        images: [
            "NBA_ball_Wilson_original_1_vgd3sv",
            "NBA_ball_Wilson_original_2_jsvb2a",
            "NBA_ball_Wilson_original_3_e62h1p",
            "NBA_ball_Wilson_original_4_kqnfbq",
        ].map(CDN),
        rating: 4.9, ratingCount: 52, stockQuantity: 25, isBestseller: true,
        reviews: [
            { userName: "Kwame Darkwa", rating: 5, comment: "Official NBA ball! The grip is unmatched — I've never played with anything this good. Worth every pesewa." },
            { userName: "Adjei Sarpong", rating: 5, comment: "Bought for our weekend basketball court. Everyone noticed the difference immediately. This ball is on another level." },
            { userName: "Abena Amoako", rating: 5, comment: "The composite leather feels amazing. No break-in needed — ready to go from the moment you unwrap it." },
            { userName: "Kojo Ofori", rating: 4, comment: "Proper NBA quality. The feel and bounce are exactly what you'd expect from the official game ball. Highly recommend." },
            { userName: "Ama Quaye", rating: 5, comment: "My son plays for his school team and this has transformed his training. Premium ball, great price from DWENS." },
        ],
    },
    {
        name: "NBA Ball Spalding Original",
        price: 270,
        categoryId: "3", subCategoryId: "", category: "Home", subCategory: "",
        brand: "Spalding",
        description: "Spalding — the name synonymous with basketball for over 100 years. This original Spalding NBA ball delivers the classic feel that generations of players have trained with. The full-grain composite leather provides consistent grip, the butyl rubber bladder holds air reliably, and the deep pebbling ensures precise ball-handling in all conditions. Built for indoor and outdoor play, this ball adapts to any surface without losing its performance characteristics. A legend in your hands.",
        images: [
            "nba_ball_spalding_original_1_yboufv",
            "nba_ball_spalding_original_2_sw8s28",
            "nba_ball_spalding_original_3_zpqfzt",
            "nba_ball_spalding_original_4_f6pcqv",
        ].map(CDN),
        rating: 4.7, ratingCount: 45, stockQuantity: 25,
        reviews: [
            { userName: "Fiifi Asante", rating: 5, comment: "Spalding never misses. Classic feel, excellent grip, and the ball maintains pressure perfectly. Real quality." },
            { userName: "Akosua Bonsu", rating: 5, comment: "Got this for my nephew who's serious about basketball. He says it's the best ball he's ever trained with." },
            { userName: "Emmanuel Darko", rating: 4, comment: "Great ball, excellent construction. The composite leather feels premium and the bounce is very consistent." },
            { userName: "Adwoa Frempong", rating: 5, comment: "A hundred years of expertise in every stitch. Spalding delivers every single time. Worth the price." },
            { userName: "Kwesi Amponsah", rating: 5, comment: "Both indoor and outdoor use — this ball handles both like a champ. Very impressed with the durability." },
        ],
    },
    {
        name: "Molten Soccer Ball",
        price: 200,
        categoryId: "3", subCategoryId: "", category: "Home", subCategory: "",
        brand: "Molten",
        description: "Molten is one of the most respected names in sports equipment worldwide — official supplier to FIBA and trusted by serious athletes. This white and blue soccer ball features a striking design, machine-stitched panels for consistent shape, and a latex bladder for natural ball feel and excellent touch. The blue accent panels improve visibility during evening and indoor training. Whether you're playing on grass, astroturf, or indoor courts, the Molten handles every surface with ease.",
        images: ["molten_soccer_ball_white_and_blue_w2fifm"].map(CDN),
        rating: 4.6, ratingCount: 33, stockQuantity: 40,
        reviews: [
            { userName: "Kwame Osei", rating: 5, comment: "Molten makes quality balls — this is no exception. Great touch, excellent visibility, holds air really well." },
            { userName: "Nana Acheampong", rating: 5, comment: "Used by serious players worldwide and now I know why. The feel of this ball during training is excellent." },
            { userName: "Aba Frimpong", rating: 4, comment: "Good ball for indoor and outdoor training. The blue and white design is very clean and easy to spot." },
            { userName: "Yaw Koomson", rating: 5, comment: "Bought for our 5-a-side group. Excellent quality and the ball performs consistently after weeks of use." },
            { userName: "Kweku Boateng", rating: 4, comment: "Solid Molten quality as expected. Good grip, good bounce, and the stitching is tight and durable." },
        ],
    },
    {
        name: "Mini JBL Bluetooth Speaker",
        price: 46,
        categoryId: "1", subCategoryId: "1-4", category: "Electronics", subCategory: "Accessories",
        brand: "JBL",
        description: "Big sound in a pocket-sized package. This Mini JBL Bluetooth speaker punches way above its price — rich bass, clear mids, and surprising volume from such a compact unit. Wireless Bluetooth connection pairs in seconds with any phone, tablet, or laptop. The built-in battery delivers hours of playtime on a single charge. Comes in multiple vibrant colours so you can match your style or pick one for every room. Perfect for your desk, bathroom, kitchen, outdoor trips, or gifting to someone who loves music.",
        images: [
            "mini_jbl_speaker_varying_colours_good_sound1_tijbai",
            "mini_jbl_speaker_varying_colours_good_sound2_fdq4b9",
            "mini_jbl_speaker_varying_colours_good_sound3_yfaxgl",
            "mini_jbl_speaker_varying_colours_good_sound4_j61njo",
            "mini_jbl_speaker_varying_colours_good_sound5_dlhehi",
            "mini_jbl_speaker_varying_colours_good_sound6_efibiq",
        ].map(CDN),
        colors: ["Black", "Blue", "Red", "Green", "Pink", "White"],
        rating: 4.5, ratingCount: 112, stockQuantity: 80, isBestseller: true, isDeal: true,
        reviews: [
            { userName: "Ama Asare", rating: 5, comment: "For GH₵46 this speaker is a steal! Sound is way better than expected. Bass is punchy for its size." },
            { userName: "Kofi Amponsah", rating: 5, comment: "Bought the red one. It's cute, loud, and connects instantly to my phone. Carrying it everywhere." },
            { userName: "Adjoa Mensah", rating: 4, comment: "Great little speaker for the price. Volume is impressive and it lasts about 5 hours on a charge. Good deal." },
            { userName: "Kwabena Tetteh", rating: 5, comment: "Got the blue one as a gift. The recipient loved it. Such good value — sounds like a speaker 3x the price." },
            { userName: "Efua Darko", rating: 4, comment: "My kitchen speaker now. Easy to clean, sounds great while cooking. The green colour is vibrant and fun." },
        ],
    },
];

function randomGhanaianReviewers() {
    return ["Kwame", "Kofi", "Kweku", "Kojo", "Nana", "Fiifi", "Ekow", "Ato", "Yaw", "Ama", "Abena", "Akosua", "Adjoa", "Adwoa", "Efua", "Akua", "Aba"];
}

async function addProducts() {
    let added = 0;
    for (const p of products) {
        const { reviews, ...productData } = p;
        const docData = {
            ...productData,
            originalPrice: productData.price,
            inStock: productData.stockQuantity > 0,
            purchaseCount: Math.floor(Math.random() * 30) + 5,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        // Remove empty subCategoryId
        if (!docData.subCategoryId) delete docData.subCategoryId;

        const docRef = await db.collection("products").add(docData);
        console.log(`✓ Added: ${productData.name} → ${docRef.id}`);

        // Add reviews as subcollection
        for (const review of reviews) {
            await db.collection("reviews").add({
                productId: docRef.id,
                userId: `seed_${Math.random().toString(36).slice(2, 8)}`,
                firebaseUserId: `seed_${Math.random().toString(36).slice(2, 8)}`,
                userName: review.userName,
                rating: review.rating,
                comment: review.comment,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });
        }
        console.log(`  └ ${reviews.length} reviews added`);
        added++;
    }
    console.log(`\n✅ Done. ${added} products added with reviews.`);
    process.exit(0);
}

addProducts().catch(e => { console.error(e); process.exit(1); });
