# W-Shop Cannabis Dispensary - UI Documentation

## Overview

W-Shop is a React-based cannabis dispensary web application built for educational purposes. The platform facilitates product browsing, order management, and admin controls for a cannabis dispensary operation.

## Color System

| Color | Hex | Usage | Tailwind Class |
|-------|-----|-------|----------------|
| **Primary** | `#2D6A4F` | Primary actions, buttons, links | `bg-primary`, `text-primary`, `hover:bg-primary-dark` |
| **Primary Dark** | `#1B4332` | Hover states for primary elements, footer bg | `hover:bg-primary-dark`, `bg-primary-dark` |
| **Primary Light** | `#40916C` | Lighter primary variant | `bg-primary-light` |
| **Accent** | `#B7E4C7` | Highlight text, labels | `text-accent` |
| **Accent Light** | `#D8F3DC` | Light accent backgrounds | `bg-accent-light` |
| **Background** | `#F8F9FA` | Page background | `bg-bg` |
| **Text** | `#212529` | Main text color | `text-text` |
| **Text Muted** | `#6C757D` | Secondary/placeholder text | `text-text-muted` |
| **Warning** | `#E76F51` | Error states, delete actions, Remove button | `bg-warning`, `text-warning`, `hover:bg-warning/5` |
| **Sativa** | `#52B788` | Completed order status, sativa strain tag | `bg-sativa/10`, `text-sativa` |
| **Indica** | `#7B2D8E` | Indica strain tag | `border-indica`, `bg-indica/10`, `text-indica` |
| **Hybrid** | `#2196F3` | Hybrid strain tag | `border-hybrid`, `bg-hybrid/10`, `text-hybrid` |

## Typography

- **Font Family**: Inter (via CSS variable `--font-sans`)
- **Headings**: `text-xl`, `text-2xl`, `text-3xl`, `text-4xl` with `font-bold`
- **Body Text**: `text-sm`, `text-base` with `text-text` color
- **Small Text**: `text-xs`, `text-[11px]`, `text-[10px]` with `text-text-muted` color
- **Monospace**: Used for order numbers and prices via `font-mono`

## Layout Patterns

### Shop Layout (Customer Flow)

```
+--------------------------------------------------+
|  Navbar (sticky top, z-40)                       |
+--------------------------------------------------+
|  AgeGate (sessionStorage gated, z-50)            |
|  +-----------------------+                       |
|  | Main Content          |                       |
|  | - Home (/)            |                       |
|  | - Cart (/cart)        |                       |
|  | - Checkout (/checkout)|                       |
|  | - Orders (/orders)    |                       |
|  +-----------------------+                       |
|  Footer (mt-auto)                                |
|  Toast (fixed bottom center)                     |
+--------------------------------------------------+
```

### Admin Layout

```
+--------------------------------------------------+
|  Top Navbar (user + logout)                       |
+--------------------------------------------------+
|  Sidebar Navigation (Products / Settings /        |
|                       Orders / Users)             |
|  +-----------------------+                        |
|  | Main Content Area     |                        |
|  | - Products Tab        |                        |
|  | - Settings Tab        |                        |
|  | - Orders Tab          |                        |
|  | - Users Tab           |                        |
|  +-----------------------+                        |
+--------------------------------------------------+
```

## Key Pages

### HomePage (`/`)
- Section header with "Our Products" heading and subtitle
- FilterBar for category (pill buttons) and effect (dropdown) filtering
- ProductGrid displaying product cards in a responsive grid
- Grid: 1 column on mobile, 2 columns on `sm:`, **4 columns on `lg:` (desktop)**
- Footer with government warning, legal notice, and about section

### LoginPage (`/login`)
- Form with email and password fields
- "Don't have an account? Register" link
- Role-based redirect: admins to `/admin`, users to previous page (via `location.state.from`)

### RegisterPage (`/register`)
- Form with full name, phone, email, password
- "Already have an account? Login" link
- Minimum 6 character password requirement

### CheckoutPage (`/checkout`)
- Three sections: Fulfillment Method, Payment Method, Order Summary
- **Fulfillment**: In-Store Pickup (with time slot) or Local Delivery (with address)
- **Payment**: KBZ Pay (QR code, screenshot upload) or Cash on Pickup/Delivery
- **Summary**: Line items, subtotal, total, "Place Order" button
- Order success state with order number, KBZ Pay details, and continue shopping link

### OrderHistoryPage (`/orders`)
- User's order history with status badges
- Cancel order functionality for pending orders
- Display of items, payment method, fulfillment details, total

### AdminPage (`/admin`)
- Tabbed interface: Products / Settings / Orders / Users
- **Products Tab**: Add/edit products with name, type, strain, price, THC/CBD, effects, weight options, description, image, stock status
- **Settings Tab**: KBZ Pay details (account name, phone, QR code URL, payment instructions)
- **Users Tab**: User management with view orders and delete actions
- **Orders Tab**: Customer order list with status updates and receipt viewing

## Components

### Navbar
- Sticky top position, `z-40`, white background, bottom border
- Logo: "W-Shop" text with leaf icon in primary rounded-lg square
- Nav links: Shop, My Orders, Cart (cart icon SVG + badge with item count)
- Admin sees: "Admin" link instead of shop nav
- Cart badge: absolute positioned, `bg-warning`, white text, shows item count
- User menu: name displayed + Logout button, or Login button (primary styled)

### Footer
- `bg-primary-dark`, white text, `mt-auto`
- Three-column grid (Government Warning / Legal Notice / About This Project)
- Dispensary License #: DISP-2024-SCHOOL-001 (MOCK)
- Copyright notice

### AgeGate
- Fixed fullscreen overlay (`z-50`) with semi-transparent black background
- Centered card with leaf icon, "W-Shop" title, age question
- Two buttons: "No, I'm Under 21" (outline style) / "Yes, I'm 21+" (primary filled)
- Stores verification in `sessionStorage` (session-level, not persistent)

### ProductGrid
- Responsive grid layout: `sm:grid-cols-2 lg:grid-cols-4`
- `gap-5` spacing between cards
- Shows loading spinner while fetching
- Shows "No products found" message when empty

### ProductCard
- Compact card with `rounded border border-gray-200` styling
- **Image**: 4:3 aspect ratio with hover scale effect, fallback to leaf emoji
- **Overlays**: Out-of-stock badge, THC/CBD cannabinoid badges (bottom-left)
- **Card body** (`p-2.5`): Product name (`text-[11px]` uppercase), description (2-line clamp), strain tag with color coding
- **Quantity/Weight selector**: Inline `h-6 w-6` buttons with centered count display
- **Footer** (`p-2.5`, `bg-gray-50`):
  - Price label + computed price (`text-sm font-bold`)
  - When **not in cart**: Full-width "Add to Cart" button (primary)
  - When **in cart**: Side-by-side buttons aligned to the right:
    - "Remove" button (left): bordered with `border-warning`, warning color scheme
    - "View Cart" link (right): bordered with `border-primary`, primary color scheme

### Cart
- Empty state with leaf emoji and "Browse Products" link
- Shows daily purchase limits (Flower: grams, Edibles: mg THC)
- List of CartItem components
- Subtotal + Total summary with "Proceed to Checkout" link

### CartItem
- Horizontal layout: leaf icon, product name/type/strain, quantity controls, price + remove
- Quantity controls: `h-7 w-7` increment/decrement buttons
- Remove button: warning-colored text link

### Checkout
- Multi-step form with sections for fulfillment, payment, and order summary
- KBZ Pay: QR code display, account details, file upload for payment screenshot
- Radio button selections with `has-[:checked]:border-primary has-[:checked]:bg-primary/5` styling
- Place Order button: primary when valid, gray/disabled when not

### Toast (App-level)
- Fixed bottom-center, bounce animation, `bg-warning`
- Used for cart-level notifications

### ToastContainer (lucide-react based)
- Fixed bottom-right, glass-panel styled
- Supports: success (emerald), error (rose), warning (amber), info (cyan) variants
- Auto-dismiss after 4.5 seconds, manual dismiss with X button

### ProtectedRoute
- Authentication guard using `<Outlet />` pattern
- Redirects unauthenticated users to `/login` with return path in `location.state`
- Shows loading spinner while auth state resolves

### ReceiptModal
- Fixed fullscreen overlay with centered modal card
- Shows: order number, customer name, total, payment status badge
- Full receipt image with zoom capability
- "KBZ Pay Transaction Verified" stamp overlay
- Close button in header and footer

### UserOrdersModal
- Admin modal for viewing a user's order history
- Summary row: name, email, total orders, total spent
- Scrollable list of orders with items, payment method, total
- Receipt button to open ReceiptModal for individual orders

### FilterBar
- **Category pills**: All, Flower, Edibles, Topicals (rounded-full buttons)
- Active state: `bg-primary text-white`; Inactive: `bg-gray-100 text-gray-600`
- **Effect dropdown**: Select with options (All Effects, Relaxing, Energizing, Sleep Aid, Focus, Creative, Euphoric, Pain Relief)
- Responsive: stacks on mobile, horizontal row on `sm:`

## Forms

### Common Form Elements

| Element | Tailwind Classes |
|---------|------------------|
| Input (text/email/password) | `w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none` |
| Select | `w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none` |
| Textarea | `w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none rows-3` |
| Checkbox | `accent-primary` |
| Radio | `accent-primary` |
| Radio Label | `flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary/5` |
| Submit Button | `w-full rounded-lg py-2.5 text-sm font-semibold transition bg-primary text-white hover:bg-primary-dark` |
| Disabled Button | `cursor-not-allowed bg-gray-200 text-gray-400` |
| Form Group Label | `mb-1 block text-sm font-medium text-text` |

### Form States
- **Submitting**: Button shows "Saving..."/"Logging in..."/"Placing Order..." with disabled state
- **Error**: Red border and warning feedback below form
- **Success**: Green "Product saved!" / "Settings saved!" message

## Status Indicators

| Status | Color Scheme |
|--------|--------------|
| **pending** | `bg-gray-100 text-text-muted` |
| **confirmed** | `bg-primary/10 text-primary` |
| **completed** | `bg-sativa/10 text-sativa` |
| **cancelled** | `bg-warning/10 text-warning` |

## Strain Tags

| Strain | Color Scheme |
|--------|--------------|
| **Sativa** | `border-sativa bg-sativa/10 text-sativa` |
| **Indica** | `border-warning bg-warning/10 text-warning` |
| **Hybrid** | `border-primary bg-primary/10 text-primary` |

## Payment Methods

- **KBZ Pay**: QR code display, account name/phone, payment instructions, screenshot upload
- **Cash on Pickup/Delivery**: Simple cash payment selection

## Screenshot Upload
- Receipt images stored at `/uploads/{filename}`
- Displayed as thumbnails in orders list
- Clickable to view full receipt in ReceiptModal

## Special Pages

### Admin Products Tab
- Grid listing of all products with edit/delete actions
- Add product form with validation (name and price required)
- Fields: name, category (Flower/Edibles/Topicals), strain (Sativa/Indica/Hybrid), price, THC/CBD content, effects, weight options (for flower), description, image URL, in-stock toggle

### Admin Settings Tab
- Currency display in MMK (non-configurable)
- KBZ Pay account details management
- QR code URL input with preview
- Payment instructions text area

### Admin Users Tab
- User list with name, email, phone, role, join date
- View orders and delete actions per user
- Admin role protection (cannot delete own admin account)

### Admin Orders Tab
- Customer order list with full details
- Status update dropdown (pending/confirmed/completed/cancelled)
- Delete order functionality
- Payment screenshot display
- Receipt modal for viewing full screenshots
