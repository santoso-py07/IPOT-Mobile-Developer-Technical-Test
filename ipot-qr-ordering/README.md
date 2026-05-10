# 🍣 IPOT QR Ordering App

Customer-facing QR ordering mobile app built for the IPOT Mobile Developer Technical Test.

**Flow:** Scan QR → Browse Menu → Customize & Add to Cart → Submit Order → Track Status

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS or Android)

### Setup

```bash
# Clone the repo
git clone https://github.com/your-username/ipot-qr-ordering.git
cd ipot-qr-ordering

# Install dependencies
npm install

# Copy env file
cp .env.example .env

# Start the dev server
npm start
```

Scan the QR code in the terminal with **Expo Go** on your phone.

### Run Tests

```bash
npm test
```

### Build APK (Android)

```bash
npx eas build --platform android --profile preview
```

---

## ⚙️ Environment Variables

| Variable | Default | Description |
|---|---|---|
| `API_BASE_URL` | `https://api.ipot.dev` | Backend base URL |
| `API_TIMEOUT` | `10000` | Request timeout (ms) |
| `ENABLE_MOCK` | `true` | Use mock data (no real API needed) |

Set `ENABLE_MOCK=false` to use the live API.

---

## 🏗️ Architecture

### Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Expo SDK 51** | Zero native setup, easy QR scanner, instant build |
| Navigation | **Expo Router** | File-based routing, deep linking built-in |
| State | **Zustand** | Minimal boilerplate, simple selectors, no provider hell |
| HTTP | **Axios** | Interceptors for auth/errors, typed responses |
| Language | **TypeScript** | Type safety across all layers |
| Testing | **Jest + RNTL** | Standard React Native testing |

### Folder Structure

```
ipot-qr-ordering/
├── app/                    # Expo Router pages (thin re-exports)
│   ├── _layout.tsx         # Root stack navigator
│   ├── index.tsx           # /  → QR Scanner
│   ├── menu.tsx            # /menu?tableId=T001
│   ├── customization.tsx   # /customization?itemId=1
│   ├── cart.tsx            # /cart
│   └── order-tracking.tsx  # /order-tracking?orderId=ORD-xxx
│
├── src/
│   ├── api/
│   │   ├── client.ts       # Axios instance + API functions
│   │   └── mockData.ts     # Offline mock responses
│   │
│   ├── models/
│   │   └── index.ts        # All TypeScript interfaces/types
│   │
│   ├── state/
│   │   ├── cartStore.ts    # Cart: items, add/remove, subtotal
│   │   ├── menuStore.ts    # Menu: fetch, filter, search
│   │   └── orderStore.ts   # Order: submit, poll status
│   │
│   ├── screens/
│   │   ├── QRScannerScreen.tsx
│   │   ├── MenuScreen.tsx
│   │   ├── CustomizationScreen.tsx
│   │   ├── CartScreen.tsx
│   │   └── OrderTrackingScreen.tsx
│   │
│   ├── components/
│   │   └── menu/
│   │       └── MenuItemCard.tsx
│   │
│   └── utils/
│       ├── helpers.ts      # Pure functions: formatPrice, parseQRCode, etc.
│       └── theme.ts        # Design tokens: colors, spacing, typography
│
└── __tests__/
    ├── cart.test.ts        # Cart store + helper tests (10 tests)
    └── menuStore.test.ts   # Menu store + filter tests (7 tests)
```

### State Management Design

Three independent Zustand stores, each owning one domain:

```
┌─────────────┐    ┌──────────────┐    ┌──────────────┐
│  menuStore  │    │  cartStore   │    │  orderStore  │
│             │    │              │    │              │
│ restaurant  │    │ tableId      │    │ currentOrder │
│ categories  │    │ items[]      │    │ loadingState │
│ items[]     │    │ addItem()    │    │ submitOrder()│
│ searchQuery │    │ removeItem() │    │ startPolling │
│ fetchMenu() │    │ getSubtotal()│    │ stopPolling()│
└─────────────┘    └──────────────┘    └──────────────┘
```

Stores are **not** connected to each other. Screens compose from multiple stores as needed. This avoids tight coupling and makes testing easy.

### Navigation Flow

```
index (QR Scanner)
    │  scan success → tableId
    ▼
menu?tableId=T001
    │  tap item
    ▼
customization?itemId=1  (modal)
    │  add to cart
    ▼
menu (back)
    │  tap cart FAB
    ▼
cart
    │  place order
    ▼
order-tracking?orderId=ORD-xxx
    │  served / new order
    ▼
index (QR Scanner)
```

### Error Handling Strategy

- **Network errors** → Axios interceptor normalizes error shape → shown in UI with retry button
- **Invalid QR codes** → `parseQRCode()` returns null → Alert with "Try Again"
- **Required customizations** → Validated before adding to cart → Alert per missing group
- **Empty cart submission** → Guarded at submit step → Alert shown
- **Loading states** → Each store has `loadingState: idle | loading | success | error`
- **Order polling** → Silent fail on network errors (retries in 5s)

---

## ✅ Features Implemented

| Feature | Status |
|---|---|
| QR Code Scanner with camera permission flow | ✅ |
| Invalid QR code handling | ✅ |
| Menu browser with categories | ✅ |
| Search / filter menu items | ✅ |
| Item customizations (required + optional) | ✅ |
| Cart with quantity controls (+/-) | ✅ |
| Remove items from cart | ✅ |
| Cart subtotal calculation | ✅ |
| Order submission with payload | ✅ |
| Order confirmation with order ID | ✅ |
| Order status polling (every 5s) | ✅ (Bonus) |
| Status progress visualization | ✅ (Bonus) |
| Mock data for offline development | ✅ |
| TypeScript throughout | ✅ |
| 17 unit tests | ✅ |

---

## 🧪 Tests

```bash
npm test
```

**Test coverage:**
- `cart.test.ts` — 10 tests: add, remove, quantity, subtotal, clear, QR parsing, price formatting
- `menuStore.test.ts` — 7 tests: fetch, error, sorting, search filter, category filter, combined filter

---

## 📝 Commit History Convention

```
feat: add QR scanner with camera permissions
feat: implement menu browser with categories and search
feat: add customization screen with required/optional groups
feat: implement cart store with quantity controls
feat: add order submission and confirmation
feat: implement order tracking with 5s polling
test: add cart store and helper unit tests
test: add menu store unit tests
chore: add README and architecture docs
```

---

## 🔮 If I Had More Time

- **AsyncStorage** caching for menu data (offline support)
- **Optimistic UI** for cart actions
- **Haptic feedback** on add to cart
- **Skeleton loaders** instead of spinner
- **GitHub Actions** CI for lint + test on PR
- **i18n** support (Indonesian + English)
