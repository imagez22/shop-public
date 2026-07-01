# DWENS

A full-stack e-commerce platform — mobile app, admin dashboard, and Firebase backend — built and running in production.

![dwens](./screenshot.webp)

- **Live site:** [www.dwensgh.com](https://www.dwensgh.com)
- **Live app (web build):** [shop-5048b.web.app](https://shop-5048b.web.app)

## About this repo

This is a public copy of the DWENS project, shared so others can see the code, learn from it, or contribute. The original repo contains the same code plus live secrets and full deploy history; this copy has all `.env` files, Firebase service account keys, and other credentials stripped out. To run it yourself you'll need your own Firebase project and API keys (see setup below).

## Features

- Full shopping flow: browse, search, filter, cart, checkout, order tracking
- Secure authentication and per-user data (cart, wishlist, orders, addresses)
- Product variants — size and color pickers with independent pricing
- Pre-orders — customers reserve out-of-stock items and get auto-notified the moment it's back
- Real-time order status push notifications ("Order Shipped 🚚")
- "For You" recommendations that adapt to purchase and cart history
- Reviews and ratings per product
- Admin dashboard for products, orders, and catalog management
- Payments via Paystack

## Engineering Highlights

Some of the patterns behind the app that go beyond a typical CRUD clone:

- **Ranked search, not just filtered search** — queries are scored by exact phrase match, word coverage, and brand relevance instead of a single Firestore `where` clause, so results are ordered by relevance ([mobile/services/api.ts](mobile/services/api.ts)).
- **In-memory TTL cache** — a 5-minute LRU-style cache in front of Firestore reads cuts repeat-navigation reads by roughly 70% without any backend changes ([mobile/services/api.ts](mobile/services/api.ts)).
- **Debounced search input** — a 300ms debounce with cancellation-on-unmount avoids firing a query on every keystroke ([mobile/app/(tabs)/search.tsx](mobile/app/(tabs)/search.tsx)).
- **Atomic purchase counters** — `FieldValue.increment()` on order creation keeps a `purchaseCount` per product for "most purchased" ranking without denormalized rewrites or race conditions ([backend/functions/lib/orders.js](backend/functions/lib/orders.js)).
- **Offline-first cart** — carts are held in AsyncStorage for guests and merged into Firestore on login, deduplicating by product + variant and summing quantities ([mobile/context/CartContext.tsx](mobile/context/CartContext.tsx)).
- **Automated pre-order pipeline** — Cloud Functions trigger on pre-order creation and on stock changes, moving orders through a `pending → notified → fulfilled` pipeline with branded emails, guarding against duplicate sends ([backend/functions/lib/preorders.js](backend/functions/lib/preorders.js)).
- **Rules-enforced security, not app-enforced** — Firestore Security Rules check `firebaseUserId` ownership and admin role at the data layer, so access control holds even if the client is bypassed entirely ([backend/firestore.rules](backend/firestore.rules)).

## Mobile App

Cross-platform app built with React Native and Expo. Provides the full shopping experience.

- Features
    - **Authentication**: Secure login and registration using Firebase Auth.
    - **Home Screen**: Dynamic banner carousel, deals, bestsellers, and category navigation.
    - **Product Details**: Image galleries, price info, ratings, reviews, and related products.
    - **Cart & Checkout**: Full cart management, shipping calculation, and secure checkout via Paystack.
    - **Search**: Advanced search with debouncing, filtering (price, category, brand), and sorting.
    - **User Profile**: Order history, address management, and wishlist.
    - **Reviews**: User-generated ratings and reviews.

- Tech Stack
    - **Framework**: React Native (Expo)
    - **Navigation**: React Navigation
    - **Animations**: Reanimated
    - **Backend Integration**: Firebase SDK

## Backend

Powers the data and business logic on Firebase's serverless infrastructure.

- Features
    - **Database**: Firestore for users, products, orders, reviews, etc.
    - **Seeding**: `seed.js` script to populate the database with demo data.
    - **Serverless Functions**: Firebase Cloud Functions for complex logic.
    - **Security**: Firestore Rules (`firestore.rules`) to secure data access.

- Tech Stack
    - **Runtime**: Node.js
    - **Database**: Firebase Firestore
    - **Admin SDK**: Firebase Admin SDK (seeding, admin tasks)
    - **Functions**: Firebase Cloud Functions

## Admin Panel

Web-based dashboard to manage the platform.

- Features
    - **Dashboard**: Overview of sales, orders, and user activity.
    - **Product Management**: Add, edit, and remove products.
    - **Order Management**: View and update order statuses.

- Tech Stack
    - **Framework**: Next.js (React)
    - **Language**: TypeScript
    - **Hosting**: Vercel

## How to Deploy

Fork this repository, then deploy each component below with your own credentials.

### Backend

1. **Create a Firebase Project**: [Firebase Console](https://console.firebase.google.com/).
2. **Enable Services**: Authentication (Email/Password), Firestore Database, Storage.
3. **Install Firebase CLI**:
    ```bash
    npm install -g firebase-tools
    firebase login
    ```
4. **Create a Service Account**: Project Settings → Service Accounts → Generate New Private Key. Save the JSON in the `backend` folder and set `FIREBASE_SERVICE_ACCOUNT_PATH` in `backend/.env` (copy from `.env.example`).
5. **Deploy**:
    ```bash
    cd backend
    npm install
    cd functions && npm install && cd ..
    # requires the Blaze plan on your Firebase project
    npm run deploy
    ```
6. **Seed Data** (optional):
    ```bash
    npm run seed
    ```

### Mobile App

1. Copy `mobile/.env.example` to `mobile/.env.local`.
2. In the [Firebase Console](https://console.firebase.google.com/), create Web, Android, and iOS apps under your project, and fill in the corresponding `EXPO_PUBLIC_FIREBASE_*` values.
3. Get a Paystack public key from the [Paystack Dashboard](https://dashboard.paystack.com) and set `EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY`.
4. Run:
    ```bash
    cd mobile
    npm install
    npm run web      # browser
    npm start        # Expo Go on device
    ```
5. To publish, use `eas build` / `eas deploy` per [Expo's docs](https://docs.expo.dev/eas/).

### Admin Panel

1. Go to [Vercel](https://vercel.com), add a new project from your fork.
2. Set root directory to `admin`, framework to Next.js.
3. Add environment variables based on `admin/.env.example`.
4. Deploy.

## How to Develop

### Prerequisites
- Node.js installed.
- Expo Go app on your phone (for mobile testing).

### Mobile App
```bash
cd mobile
npm install
npm start
```
Scan the QR code with Expo Go (Android) or Camera (iOS).

### Backend
```bash
cd backend
npm install
npm run seed   # optional, resets demo data
```

### Admin Panel
```bash
cd admin
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

## Contributing

Found a bug, have an idea, or want to build on this? Open an issue or a pull request — contributions and forks are welcome.

## Credits

This project started from [basir/amazon-clone](https://github.com/basir/amazon-clone), an open-source Amazon clone boilerplate. Big thanks to [basir](https://github.com/basir) for the original template — DWENS was built and customized on top of it into its own product with a distinct brand, Paystack payments, and a live deployment.

## Support

If this project is useful to you, consider starring the repo, following along, or leaving a comment on what you'd like to see next. You can also connect with me on [LinkedIn](https://www.linkedin.com/in/akli-joshua-eric-yao-306b85364/).
