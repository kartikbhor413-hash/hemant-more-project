# MANGO STAY — COMPLETE DEVELOPER & CODEX ARCHITECTURE GUIDE

> **Project:** Mango Stay  
> **Website:** https://mangostay.in  
> **Destination:** Nashik & Sahyadri Hills, Maharashtra, India  
> **Stack:** Zero-framework static site (HTML5, Vanilla CSS3, Vanilla ES6+ JavaScript)  
> **Hosting & Deployment:** Cloudflare Pages / Workers Static Assets via GitHub

---

## 1. Project Overview & Design Philosophy

Mango Stay is a curated villa collection website featuring 12 active private rental villas across three distinct hospitality tiers:
1. **Premium Villas (4 villas):** Comfort-led private stays with pools and gardens (3 to 5 BHK, ₹12,000 – ₹25,000).
2. **Luxury Villas (2 villas):** Elevated architectural retreats with generous lawns and private pools (4 BHK, ₹30,000 – ₹40,000).
3. **Ultra Luxury Villas (6 villas):** Grand private hillside and lakeview estates (4 to 7 BHK, ₹35,000 – ₹75,000).

### Key Architectural Principles
- **No Heavy Frameworks or Bundlers:** Zero npm build step, zero minification pipeline required for deployment. Any static file server serves the exact source directly.
- **Hybrid Single-Page Experience (SPA) + Deep Linking:** The homepage acts as an interactive portal where users can browse, filter, and open villa websites inside an in-page modal iframe without losing browser history or URL shareability.
- **Standalone Villa Page Compatibility:** Each villa page under `villas/` can also be loaded directly in a browser (e.g., from search engine results or shared links), automatically adapting into a standalone layout with a "← All Villas" return link.
- **Direct WhatsApp Concierge Integration:** Bookings are conducted directly via WhatsApp with auto-formatted inquiry strings (dates, nights, guest count, and property name).

---

## 2. Directory & File Structure

```text
Mango stay/
├── index.html                           # Main homepage and collection portal
├── sitemap.xml                          # SEO sitemap for search indexing
├── robots.txt                           # Search engine crawling rules
├── wrangler.jsonc                       # Cloudflare Pages / Workers static deployment config
├── .assetsignore                        # Cloudflare assets ignore list
├── README.md                            # Basic project overview
├── PRICE_UPDATE_NOTES.md                # Reference prices and guest capacities
├── PHOTO_SHA256_MANIFEST.json           # SHA-256 integrity checksums for all media assets
├── CODEX_GUIDE.md                       # This comprehensive architecture & Codex guide
│
├── assets/
│   ├── css/
│   │   ├── home.css                     # Primary stylesheet for index.html
│   │   ├── villa-polish.css             # Base polish overrides for villa detail pages
│   │   ├── villa-responsive.css         # Mobile and tablet responsiveness for villa detail pages
│   │   ├── villa-theme.css              # Typography and color tokens for villa detail pages
│   │   └── villas/                      # Individual scoped CSS for each villa
│   │       ├── villa-01.css             # The Mango Stay
│   │       ├── villa-02.css             # Serivaas | The Lakeview Estate
│   │       ├── villa-03.css             # Nature Villa
│   │       ├── villa-04.css             # Swapnkiran Villa
│   │       ├── villa-05.css             # Bandish Villa
│   │       ├── villa-06.css             # Beze Villa
│   │       ├── villa-07.css             # Manas Villa
│   │       ├── villa-09.css             # APB1 Villa
│   │       ├── villa-10.css             # APB2 Villa
│   │       ├── villa-11.css             # APB3 Villa
│   │       ├── villa-12.css             # APB4 Villa
│   │       └── villa-13.css             # APB5 Villa
│   │
│   ├── js/
│   │   ├── home-core.js                 # Navbar scroll, mobile menu, IntersectionObserver reveal
│   │   ├── home-collections.js          # Core routing, modal collections, iframe loader, back button
│   │   ├── home-directory.js            # Scroll progress, directory tabs, open-villa / jump triggers
│   │   ├── home-card-links.js           # Forward card taps & keyboard Enter/Space to links
│   │   ├── home-copyright.js            # Dynamic year injection in footer
│   │   ├── home-splash-fallback.js      # Preloader / splash screen dismiss failsafe
│   │   ├── villa-standalone.js          # Standalone mode detector & progress bar for villa pages
│   │   └── villas/                      # Individual scoped controllers for each villa
│   │       ├── villa-01.js to 13.js     # Lightbox gallery, interactive calendar & booking form
│   │       └── villa-01..04-whatsapp.js # WhatsApp enquiry link handler for legacy villas 1-4
│   │
│   └── images/                          # Original WebP, JPG, PNG and SVG assets (200+ images)
│
└── villas/                              # Standalone villa HTML pages
    ├── villa-01.html                    # The Mango Stay (3 BHK · Premium)
    ├── villa-02.html                    # Serivaas (Lakeview Estate · Ultra Luxury)
    ├── villa-03.html                    # Nature Villa (5 BHK · Premium)
    ├── villa-04.html                    # Swapnkiran Villa (4 BHK · Premium)
    ├── villa-05.html                    # Bandish Villa (4 BHK · Luxury)
    ├── villa-06.html                    # Beze Villa (3 BHK · Premium)
    ├── villa-07.html                    # Manas Villa (4 BHK · Luxury)
    ├── villa-08.html                    # [Archived / Unlinked] Rise Villa / The Rice Villa
    ├── villa-09.html                    # APB1 Villa (4 BHK · Ultra Luxury)
    ├── villa-10.html                    # APB2 Villa (5 BHK · Ultra Luxury)
    ├── villa-11.html                    # APB3 Villa (7 BHK · Ultra Luxury)
    ├── villa-12.html                    # APB4 Villa (7 BHK · Ultra Luxury)
    └── villa-13.html                    # APB5 Villa (5 BHK · Ultra Luxury)
```

---

## 3. Villa Index Mapping & Data Contract

Each villa has a canonical index in JavaScript matching `villas/villa-NN.html` where `NN = (index + 1)`.

| Index | File Name | Villa Name | Tier | Bedrooms | Capacity | Nightly Rate | Status |
|:---:|:---|:---|:---:|:---:|:---:|:---:|:---:|
| `0` | `villa-01.html` | The Mango Stay | Premium | 3 BHK | 8 Guests | ₹12,000 | Active |
| `1` | `villa-02.html` | Serivaas \| The Lakeview Estate | Ultra Luxury | 4 BHK | 15 Guests | ₹60,000 | Active |
| `2` | `villa-03.html` | Nature Villa | Premium | 5 BHK | 8 Guests | ₹20,000 | Active |
| `3` | `villa-04.html` | Swapnkiran Villa | Premium | 4 BHK | 8 Guests | ₹25,000 | Active |
| `4` | `villa-05.html` | Bandish Villa | Luxury | 4 BHK | 12 Guests | ₹30,000 | Active |
| `5` | `villa-06.html` | Beze Villa | Premium | 3 BHK | 8 Guests | ₹18,000 | Active |
| `6` | `villa-07.html` | Manas Villa | Luxury | 4 BHK | 12 Guests | ₹40,000 | Active |
| `7` | `villa-08.html` | The Rice / Rise Villa | *Retired* | 4 BHK | 12 Guests | ₹35,000 | **Unlinked / Inactive** |
| `8` | `villa-09.html` | APB1 Villa | Ultra Luxury | 4 BHK | 10 Guests | ₹35,000 | Active |
| `9` | `villa-10.html` | APB2 Villa | Ultra Luxury | 5 BHK | 15 Guests | ₹55,000 | Active |
| `10` | `villa-11.html` | APB3 Villa | Ultra Luxury | 7 BHK | 15 Guests | ₹75,000 | Active |
| `11` | `villa-12.html` | APB4 Villa | Ultra Luxury | 7 BHK | 15 Guests | ₹75,000 | Active |
| `12` | `villa-13.html` | APB5 Villa | Ultra Luxury | 5 BHK | 12 Guests | ₹55,000 | Active |

> [!CRITICAL]
> **Why Slot 7 is Reserved in JavaScript:**
> In `assets/js/home-collections.js`, slot index 7 is explicitly initialized as `null`:
> ```javascript
> const luxuryNames = ["Bandish Villa", "Beze Villa", "Manas Villa", null];
> const luxuryPages = ["villas/villa-05.html", "villas/villa-06.html", "villas/villa-07.html", null];
> ```
> This preserves the zero-based indexing (`0` through `12`) so that APB1 through APB5 keep their exact indices (`8`, `9`, `10`, `11`, `12`), matching their `data-index` attributes and `villa-09.html` through `villa-13.html` filenames. **Never splice or remove slot 7 without re-indexing all subsequent villas.**

---

## 4. Homepage Systems & Navigation Mechanics

### A. Dual Presentation System
The homepage provides two complementary ways for visitors to browse villas:
1. **Curated Tier Modal Views:**
   - `#premium-villas` (4 villas)
   - `#luxury-villas` (2 villas)
   - `#ultra-luxury-villas` (6 villas)
   Opened via the 3 hero tier cards (`#premiumExplore`, `#luxuryExplore`, `#ultraExplore`).
2. **Directory Grid (`#all-villas`):**
   - Quick-access responsive card grid displaying all 12 villas on the homepage.
   - Filter tabs: `All (12)`, `Premium (4)`, `Luxury (2)`, `Ultra Luxury (6)` managed by `assets/js/home-directory.js`.
   - Offers "Quick View" (opens inside modal iframe) and "Full Page" (navigates directly to standalone page).

### B. In-Page SPA Routing (`assets/js/home-collections.js`)
- **Screen States:** `'home'`, `'premium'`, `'luxury'`, `'ultra'`, `'villa'`.
- **History Push/Pop:** Every modal open or villa preview pushes a history state:
  - `#premium-villas`, `#luxury-villas`, `#ultra-luxury-villas`, or `#villa-N`.
  - Android/iOS system "Back" gesture smoothly pops to the parent collection instead of leaving the website.
- **Top Back Button (`#villaBack`):**
  - Dynamically calculates parent collection via `parent = (i === 1 || i >= 8) ? 'ultra' : (i >= 4 && i !== 5) ? 'luxury' : 'premium'`.
  - Label dynamically mutates via `MutationObserver` to:
    - `"← Back to Premium Villas"`
    - `"← Back to Luxury Villas"`
    - `"← Back to Ultra Luxury Villas"`

### C. Deep Link Safeguards
Deep links like `https://mangostay.in/#villa-5` automatically load the corresponding villa iframe. If an invalid or retired deep link is accessed (such as `#villa-8`), the router automatically redirects to `#luxury-villas` without throwing errors or displaying a blank frame.

---

## 5. Villa Detail Page Architecture

Each `villas/villa-NN.html` page is a self-contained experience containing:
1. **Hero Section:** Fullscreen visual cover with property name, capacity, and rate.
2. **Story / Overview Section:** Architectural narrative and highlights.
3. **Amenities Grid:** Custom icon tags (pool, garden, air conditioning, caretaker, private lawn).
4. **Interactive Lightbox Photo Gallery:**
   - Tap/click to expand full-screen modal gallery.
   - Supports keyboard arrow navigation (`←` / `→` / `Esc`) and mobile touch gestures (swipe left/right).
5. **Interactive Booking Calendar & WhatsApp Concierge:**
   - Built into `assets/js/villas/villa-NN.js`.
   - Allows users to select check-in and check-out dates, number of guests, and check-in time.
   - Calculates night count and formats an inquiry text to WhatsApp number `+91-96994-86524`.

---

## 6. How to Edit & Maintain the Project (Codex Playbook)

### Editing Villa Prices or Guest Capacities
When updating a villa's price or capacity:
1. **Homepage Directory:** Update `.dir-price` and `.dir-meta` in `index.html` under `#all-villas`.
2. **Collection Modal:** Update `.villa-card-price` and `.villa-member-count` in `index.html` under the respective collection section.
3. **Villa Page:** Update the price and capacity in `villas/villa-NN.html` and its JSON-LD structured data.
4. **Documentation:** Record the change in `PRICE_UPDATE_NOTES.md`.

### Adding or Removing a Villa
If modifying collection membership:
1. **Card Markup:** Add or remove `<article class="premium-villa ...">` in `index.html`.
2. **Directory Markup:** Add or remove `<article class="dir-card" data-tier="...">` in `index.html`.
3. **Count Elements:** Update:
   - Tier card badge: `<div class="tier-number">` (e.g. `02 · Two Villas`).
   - Section heading: `<h2 class="section-heading">` (e.g. `Twelve villas...`).
   - Filter buttons: `All Villas (N)` and directory tab `All (12)`.
   - Structured data `numberOfItems` in `index.html`.
4. **JS Routing Arrays:** If replacing or retiring an item, ensure indices 0–12 remain aligned with `villas/villa-NN.html`.
5. **Preserve Photos:** Do not delete image assets from `assets/images/`.

### CSS Editing Hierarchy
- `assets/css/home.css` contains all styles for `index.html` (including responsive breakpoints `@media (max-width: 900px)`, `@media (max-width: 700px)`, `@media (max-width: 360px)`).
- When styling villa pages, edit `assets/css/villa-polish.css` or `assets/css/villa-responsive.css` for site-wide adjustments, or `assets/css/villas/villa-NN.css` for a specific villa.

---

## 7. Local Testing & Verification Procedures

### Running the Local Preview
Modern browsers restrict `iframe` loading and history navigation when opened as local files (`file:///`). Always run a local web server:

```powershell
# Preferred (Python built-in)
python -m http.server 8000

# Alternative (Node.js)
npx serve
```
Open **`http://localhost:8000`** in Chrome, Edge, or Firefox.

### Pre-Deployment Verification Checklist
- [ ] **Homepage Load:** Splash screen clears promptly without visual layout shifts.
- [ ] **Collection Modals:** Click each tier card ("Explore Premium", "Explore Luxury", "Explore Ultra Luxury") and verify all active villas appear.
- [ ] **Counters & Filters:** Test "Garden", "Pool", "Family", and "All Villas" filter pills inside each modal.
- [ ] **Iframe Previews:** Click "Explore Villa" on every villa; verify the detail page loads with working gallery and booking calendar.
- [ ] **Back Navigation:** Click "← Back to ..." and test browser back button.
- [ ] **12-Villa Directory:** Filter by All, Premium, Luxury, and Ultra Luxury tabs; verify correct card counts (4 + 2 + 6 = 12).
- [ ] **WhatsApp Concierge:** Select dates on any villa page and verify the WhatsApp link formats correctly.
- [ ] **Console Errors:** Open browser DevTools (`F12`) and confirm zero JavaScript errors or missing network assets (404s).

---

## 8. Deployment Workflow

### Cloudflare Pages
1. Push commits to the repository:
   ```powershell
   git add .
   git commit -m "Update site details"
   git push origin <branch-name>
   ```
2. Cloudflare Pages automatically synchronizes the root directory (`.`) with production.
3. No build script or command is required.
