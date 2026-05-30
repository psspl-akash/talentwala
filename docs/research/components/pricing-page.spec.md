# Pricing Page Specification
- **Route:** `src/app/pricing/page.tsx`
- **Title:** Pricing Plans | Talentwale
- **Screenshot:** `docs/design-references/page-pricing.png`

## Layout
```
Navbar
section.pricing-hero (dark blue bg, padding 60px 0)
  h1 "Pricing Plans" — white, 48px, center
section.pricing-plans (padding 60px 0)
  div.container
    h2 "Hire smarter with the right plan"
    p subtitle
    div.plans-grid (4 cards)
Footer
```

## Hero Banner
- Background: #263291 (dark blue)
- h1 "Pricing Plans" — white, 48px, center, font-weight 400

## Plans Section
- h2: "Hire smarter with the right plan" — 32px, center, #111111
- p: "Smart hiring solutions tailored for growing teams and enterprises. Get flexibility, control, and expert support in one place." — 14px, center, #666666, mb-8
- Grid: 4 columns on desktop, 2 on tablet, 1 on mobile, gap 24px

## Pricing Cards
Each card: white bg, border-radius 10px, padding 32px, border (color varies per plan).

### Plan 1 — Starter
- Border: 1px solid rgb(186, 92, 255) — purple
- Name: "Starter" — 20px, 600, #111111
- Subtitle: "Perfect for getting started with hiring."
- Price: **₹5000** — 36px, 700, #263291; then "5000 credits" — 14px, #666
- Features (✓ checkmarks):
  - Post and manage job listings easily
  - Access candidate applications instantly
  - Schedule interviews seamlessly
  - Get smart candidate suggestions
- Button: "Buy Credits" — border 1px solid #263291, color #263291, hover bg #263291 hover color white

### Plan 2 — Basic
- Border: 1px solid rgb(80, 182, 255) — blue
- Name: "Basic"
- Subtitle: "Basic Hiring Plan."
- Price: **₹10000** / 12000 credits
- Features:
  - Spend all credits on job postings
  - OR use them entirely to unlock candidates
  - OR mix usage across jobs, candidates, and AI reports
  - Choose what matters most for your hiring needs

### Plan 3 — Growth ⭐ (highlighted/popular)
- Border: 1px solid rgb(255, 157, 123) — orange
- Name: "Growth"
- Subtitle: "Growing Hiring Plan."
- Price: **₹25000** / 30000 credits
- Features:
  - Allocate credits across multiple job postings
  - Unlock large volumes of candidate profiles
  - Use AI reports as needed
  - Mix and match credit usage without restrictions

### Plan 4 — Professional
- Border: 1px solid rgb(105, 165, 77) — green
- Name: "Professional"
- Subtitle: "Built for hiring at scale."
- Price: **₹50000** / 75000 credits
- Features:
  - Spend credits in any combination
  - High-volume job posting and candidate unlocking
  - Extensive use of AI insights and recommendations
  - Ideal for continuous, large-scale recruitment

## Card Styles
- Card: bg white, border-radius 10px, padding 32px
- Plan name: 20px, 600, #111111
- Price: 36px, 700, #263291
- Credits: 14px, #666666
- Feature list: 14px, #555, each item with a ✓ checkmark icon (color matches card border)
- Button: full-width, border 1px solid #263291, color #263291, bg transparent, hover reverses
- padding: 10px 0, border-radius 5px

## Notes
- Use shared Navbar + Footer
- No interactivity needed (static page)
- "Buy Credits" buttons are static (no onClick handler needed)
