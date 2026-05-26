# Talentwale.com — Behaviors

## Scroll Behaviors

### Header
- **header.landing-header** is `position: sticky; top: 0; z-index: 1000`
- Always white (`background: rgb(255,255,255)`) with `box-shadow: rgba(0,0,0,0.1) 0px 4px 10px 0px`
- No scroll-triggered state change — sticky from the start

### Scroll-reveal animations
- Sections have class `animation-bottom` — they use ScrollReveal.js (confirmed via `data-sr-id` attributes)
- Elements animate: `opacity: 0 → 1`, `transform: matrix3d(translateY(50px)) → translateY(0)`, `transition: opacity 2s cubic-bezier(0.5,0,0,1), transform 2s cubic-bezier(0.5,0,0,1)`
- Trigger: element enters viewport
- Implementation: CSS `opacity + transform` transition, triggered by IntersectionObserver or ScrollReveal

## Click / Interactive Behaviors

### Hero Multi-Step Wizard
- The hero section has a 4-step onboarding wizard: Industry → Experience → Location → Department
- Shows one step at a time with Back/Next buttons
- Industry step: pill buttons (Engineering, Metal, Textile, Plastic, Food Processing, Chemicals, Other)
- Each step shows related floating tag on the right banner image (industry-tag, experience-tag, location-tag, department-tag)
- Tags animate (fade-in class) when step changes

### Featured Role Cards
- 4 cards in a grid (Leadership, Management, Executive/Engineer, Operator/Technician)
- Clickable (`featured-role-card--clickable` class)
- Static display, no tab switching — just individual cards

### Industries Section
- Auto-scrolling marquee carousel (CSS animation `marquee` keyframe)
- Infinite loop, 3 rows of duplicated items
- Click industry pill → filter jobs (links to job listing)
- Pagination dots at bottom (1-5)

### Latest Jobs Section
- Department filter tabs carousel (slick slider for tab buttons)
- "All", "Production", "Design", "Maintenance", etc. filters
- Click tab → shows related job cards below
- INTERACTION MODEL: click-driven tab switching

### Popular Companies Section
- List of companies with job/vacancy counts
- Click company card → navigate to company jobs

### Top Companies Section
- 3 tabs: Large Scale Industries, Medium Scale Industries, Small Scale Industries
- Shows company logos in a carousel for selected tab
- INTERACTION MODEL: click-driven tab switching

### Testimonials Section
- Auto-playing carousel (slick slider)
- Shows testimonial card with company image, quote text, person name, role
- Manual prev/next also available

## Hover Behaviors

### Buttons
- `.btn-primary` (brand blue): lightens on hover
- `.btn-secondary` (dark): slightly lighter
- `.btn-outline-primary`: fills with blue

### Featured Role Cards
- Subtle scale or shadow enhancement on hover

### Nav Links
- `.nav-link`: color change on hover

## Responsive Behaviors

### Mobile (390px)
- Navigation: hamburger menu collapses the nav links
- Hero: single column, banner image moves below content
- Featured roles: 2-column grid or single column
- Industries: marquee still scrolls but smaller items
- Latest Jobs: single column cards
- Search form: stacks vertically

### Breakpoints
- Mobile → Desktop transition at ~768px (Bootstrap lg breakpoint)
- Container max-width: 1260px + 24px padding

## Animation Patterns

### Hero Banner Image Overlays
- `.industry-tag`, `.experience-tag` — absolute positioned square tiles (100×100px) with frosted glass look
- `.location-tag`, `.department-tag` — absolute positioned pill shapes (48px height) with colored gradients
- Content inside fades/cycles with `fade-in` class and JS-driven text rotation

### Banner Title
- `.animation-left` — slides in from left on load
- `.animation-right` — slides in from right on load (banner image)
