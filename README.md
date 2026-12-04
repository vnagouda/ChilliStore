# Y V R Chilli — Forged by the Andhra Sun

> **Single-Origin Andhra Pradesh Whole Chilies & Sub-38°C Cold-Ground Powders**  
> A production-grade, 60fps luxury D2C storefront built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **GSAP (ScrollTrigger)**, and **Lenis**.

![Y V R Chilli Desktop Hero](docs/screenshots/desktop-hero.png)

---

## The Story: Helping a Friend's Business Grow

Every great spice in India has a story, and most of the finest chilies in the world come from the sun-baked black cotton soils of **Guntur and Prakasam in Andhra Pradesh**.

A close friend of mine runs a heritage family chili business in Andhra Pradesh—working directly with growers who sun-cure thick-skinned **Guntur Sannam S4**, deeply wrinkled **Byadgi Velvet**, and fiery **Teja S17** pods on clean terracotta beds, then cold-grind them below 38°C so the natural capsaicin oils and capsanthin pigment are never scorched.

Despite having a product far superior to commercial supermarket spice powders, their business was stuck in the traditional wholesale cycle:
- Heavy dependence on local mandis and middlemen who compressed farmer margins.
- Zero direct-to-consumer (D2C) digital presence to tell the provenance story.
- No way for home cooks and culinary purists in Hyderabad, Bengaluru, Mumbai, Delhi, or Chennai to verify delivery speed or order fresh micro-lot harvests online.

**I built this flagship web experience to help my friend transition from offline wholesale into a modern luxury Indian D2C brand.** The goal wasn't just to put products in a grid—it was to craft a tactile, editorial storefront that communicates the heat, color, and craft of Andhra chilies within the first three seconds of landing, while keeping the underlying TypeScript data architecture clean and ready to wire directly into **PostgreSQL**, **Razorpay**, **GST invoicing**, and **Shiprocket**.

---

## Website Visual Tour

### 1. Cinematic Hero, Video Parallax & Live PIN-Code Delivery Check
Auto-playing looping hero video (`/videos/chili-hero.mp4`) paired with GSAP ScrollTrigger scale/fade parallax, staggered Cormorant Garamond serif typography, and an inline 6-digit Indian PIN-code serviceability checker wired to `/api/logistics/serviceability`.

![Hero Section and PIN-Code Delivery Checker](docs/screenshots/desktop-hero.png)

### 2. Signature 2026 Harvest Collection
Three-column luxury product showcase featuring weight selector pills (`100g`, `250g`, `500g`, `1kg`) with smooth rolling INR (`₹`) price transitions, 3D magnetic hover tilt with subtle crimson cursor lighting, HSN/GST transparency, and instant Add-to-Cart feedback.

![Signature Collection Product Cards](docs/screenshots/desktop-collection.png)

### 3. Interactive Scoville Heat Meter & Slide-Over Cart Drawer
Clicking between **Mild**, **Medium**, **Volcanic**, and **All Harvests** morphs a glowing crimson indicator via Framer Motion `layoutId` and dynamically filters the product showcase. The slide-over **Harvest Bag** calculates live subtotals, 5% GST tax breakdowns, and quantity updates.

![Interactive Scoville Heat Meter and Slide-Over Cart Drawer](docs/screenshots/desktop-scoville-cart.png)

### 4. Mobile-First Responsiveness (Verified down to 375px)
Zero horizontal overflow, collapsible floating glass navigation, and thumb-friendly weight pills and cart controls engineered for Indian mobile shoppers.

<p align="center">
  <img src="docs/screenshots/mobile-view.png" alt="Y V R Chilli 375px Mobile View" width="360" />
</p>

### 5. Editorial Product Photography
| Guntur Sannam S4 (35,000 SHU) | Byadgi Velvet (18,000 SHU) | Teja Volcanic Powder (85,000 SHU) |
| :---: | :---: | :---: |
| ![Guntur Sannam S4](public/images/guntur-sannam.jpg) | ![Byadgi Velvet](public/images/byadgi-velvet.jpg) | ![Teja Volcanic Powder](public/images/teja-volcanic.jpg) |

---

## Architecture & Engineering Workflow

### Design System
- **Palette**: Obsidian Charcoal (`#0B0909`), Deep Basalt (`#161212`), Volcanic Crimson (`#C81E1E`), Sunlit Ember (`#F97316`), Burnished Gold (`#D4A373`), Warm Ivory (`#F7F3EB`).
- **Typography**: Self-hosted via `next/font/google` — **Cormorant Garamond** (editorial display/headlines), **Plus Jakarta Sans** (UI & body), and **Source Code Pro** (SHU ratings, SKUs, HSN/GSTIN/FSSAI codes).

### Motion & Performance Workflow
1. **Smooth Scroll Inertia (`Lenis` + `GSAP ScrollTrigger`)**: `SmoothScrollProvider` syncs Lenis's RAF loop into `gsap.ticker` and updates `ScrollTrigger` on every scroll frame.
2. **Curtain Preloader**: `CurtainPreloader` displays the `Y V R` monogram and burnished gold hairline before lifting via a GPU-composited `clip-path` reveal into the Hero.
3. **Hero Video & Provenance Parallax**: GSAP `ScrollTrigger` drives scrubbed `scale`, `y`, and `opacity` transforms on the hero background video and provenance photography.
4. **Interactive Micro-Interactions**:
   - **Scoville Heat Meter**: Shared-element glowing crimson pill using Framer Motion `layoutId`.
   - **Rolling INR Price**: Per-digit spring slot transition (`RollingPrice`) whenever a customer toggles between `100g`, `250g`, `500g`, and `1kg`.
   - **Magnetic Hover Tilt**: `useMotionValue` + `useSpring` 3D tilt + radial crimson spotlight sheen on desktop cards.
5. **Performance & Accessibility**:
   - Below-the-fold sections (`ProvenanceSection`, `Footer`, and `CartDrawer`) are lazy-loaded via `next/dynamic`.
   - Full `prefers-reduced-motion` support via `<MotionConfig reducedMotion="user">` and explicit checks in Lenis, GSAP, and 3D tilt hooks.

### Project Structure
```text
├── docs/
│   └── screenshots/              # Live desktop & mobile screenshots for documentation
├── public/
│   ├── images/                   # Hero poster & studio product photography
│   └── videos/
│       └── chili-hero.mp4        # Looping 1080p hero background video
├── src/
│   ├── app/
│   │   ├── api/logistics/serviceability/
│   │   │   └── route.ts          # PIN-code serviceability API (Shiprocket-ready)
│   │   ├── globals.css           # Tailwind layers, Lenis & reduced-motion rules
│   │   ├── layout.tsx            # Fonts, metadata, MotionConfig, Cart & Lenis providers
│   │   └── page.tsx              # App Router entry point
│   ├── components/
│   │   ├── CartDrawer.tsx        # Slide-over Harvest Bag with GST breakdown
│   │   ├── CurtainPreloader.tsx  # "Y V R" monogram curtain reveal
│   │   ├── Footer.tsx            # UPI/COD badges, GSTIN, FSSAI & newsletter
│   │   ├── HeroSection.tsx       # Parallax video hero & staggered kinetic headline
│   │   ├── LandingPageClient.tsx # Client shell with next/dynamic lazy loading
│   │   ├── Navbar.tsx            # Floating glass navbar & live cart badge
│   │   ├── PinCodeChecker.tsx    # Inline 6-digit PIN delivery preview
│   │   ├── ProductCard.tsx       # Weight pills, rolling price & magnetic 3D tilt
│   │   ├── ProductShowcase.tsx   # Animated filtered collection grid
│   │   ├── ProvenanceSection.tsx # Guntur & Prakasam farm story with scroll parallax
│   │   ├── RollingPrice.tsx      # Rolling ₹ digit transition component
│   │   ├── ScovilleHeatMeter.tsx # layoutId morphing heat tier filter
│   │   └── SmoothScrollProvider.tsx
│   ├── context/
│   │   └── CartContext.tsx       # Cart state, totals & 5% GST calculation
│   ├── data/
│   │   └── products.ts           # Mock 2026 harvest catalog & variants
│   └── types/
│       └── commerce.ts           # PostgreSQL/Razorpay/GST/Shiprocket-ready types
```

---

## Future Work & Production Roadmap

All frontend models (`Product`, `ProductVariant`, `CartItem`, `ServiceabilityResponse`) in `src/types/commerce.ts` are intentionally shaped with database IDs, warehouse SKUs, gram weights, HSN codes (`09042110` / `09042211`), and GST rates so the backend stack plugs straight underneath without refactoring the UI:

- [ ] **PostgreSQL + Prisma / Drizzle ORM**: Persist products, weight variants, real-time batch stock counts, customer profiles, and order histories.
- [ ] **Razorpay Checkout Integration**: Wire up `/api/checkout/razorpay` for UPI, Cards, NetBanking, and verified Cash-on-Delivery (COD) with webhook signature verification.
- [ ] **Automated Indian GST Tax Invoicing**: Generate downloadable PDF tax invoices with seller GSTIN, HSN codes, and automatic CGST/SGST (intra-state AP) vs. IGST (inter-state) splits.
- [ ] **Shiprocket Logistics Pipeline**: Replace the mock zone table in `/api/logistics/serviceability` with live Shiprocket Courier Serviceability API calls, automated AWB airway-bill generation, pickup scheduling from Guntur, and real-time tracking webhooks.
- [ ] **WhatsApp Business Order Updates**: Automated WhatsApp dispatch alerts, tracking links, and seasonal micro-lot harvest notifications.
- [ ] **Farm-to-Pouch Batch Traceability**: QR codes on every UV-shielded pouch linking to harvest date, farm estate coordinates, and lab-tested SHU / ASTA color reports.
- [ ] **Admin Operations Dashboard**: Internal portal for managing inventory, updating harvest pricing, printing shipping labels, and viewing B2B / HoReCa bulk inquiries.

---

## Getting Started Locally

```bash
# 1. Clone the repository
git clone https://github.com/vnagouda/ChilliStore.git
cd ChilliStore

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev

# 4. Typecheck and build for production
npm run typecheck
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000) in your browser to explore the storefront.
