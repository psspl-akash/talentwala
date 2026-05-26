# Featured Roles Section Specification

## Overview
- **Target file:** `src/components/FeaturedRoles.tsx`
- **Screenshot:** `docs/design-references/hero-section.png` (just below search)
- **Interaction model:** click-driven (each card is a link/button)

## DOM Structure
```
section.featured-role-section
  div.container (max-width 1260px)
    div.featured-role-wrapper (padding 30px 0)
      div.featured-role-grid (CSS grid, 4 cols, gap 16px)
        article.featured-role-card.theme-purple (×1)
        article.featured-role-card.theme-blue (×1)
        article.featured-role-card.theme-orange (×1)
        article.featured-role-card.theme-green (×1)
```

Each card:
```
article.featured-role-card.featured-role-card--clickable.theme-{color}
  div.featured-role-icon (gradient circle, 54×54px)
    i.icon.icon-{name} (talentwale icon font, 28px, white)
  div.featured-role-content
    h3 (16px, 500, #111111) — role title
    p (12px, 400, #666666, 21px line-height) — role description
  span.featured-role-arrow
    i.icon.icon-arrow-up-right (13px, 600, #eb212d)
```

## Computed Styles

### .featured-role-grid
- display: grid
- grid-template-columns: repeat(4, 1fr)
- gap: 16px

### article.featured-role-card
- display: flex
- flex-direction: row
- align-items: flex-start
- gap: 9px
- padding: 16px
- background: #ffffff
- border-radius: 20px
- box-shadow: rgba(38,50,145,0.2) 0px 24px 50px 0px
- border: 1px solid #dddddd
- width: 297px
- height: 104px
- cursor: pointer

### .featured-role-icon
- display: flex
- align-items: center
- justify-content: center
- width: 54px; height: 54px
- border-radius: 100%
- padding: 12px
- font-size: 30px (icon)
- color: #ffffff

### Icon gradients by theme:
- purple: linear-gradient(135deg, rgb(165,61,255), rgb(195,124,255))
- blue: linear-gradient(135deg, rgb(58,141,255), rgb(93,183,255))
- orange: linear-gradient(135deg, rgb(255,138,74), rgb(255,180,120))
- green: linear-gradient(135deg, rgb(99,169,58), rgb(127,200,90))

### h3 (role title)
- font-size: 16px
- font-weight: 500
- color: #111111
- line-height: 22px
- margin-bottom: 4px

### p (role description)
- font-size: 12px
- font-weight: 400
- color: #666666
- line-height: 21px

### .featured-role-arrow
- margin-left: auto (pushed right)
- color: #eb212d

## Card Data

| Theme | Icon Class | Title | Description |
|-------|-----------|-------|-------------|
| purple | icon-leadership | Leadership | Directors, Heads, VP and other leadership positions |
| blue | icon-management | Management | Managers, Team Leads & Department management roles |
| orange | icon-executive | Executive/Engineer | Technical experts, engineers & professional contributors |
| green | icon-operator | Operator/Technician | Skilled operators handling technical & field operations |

## States & Behaviors
- Static display, cards link to job listing filtered by role level
- No active/selected state — all look the same

## Responsive Behavior
- **Desktop (1440px):** 4-column grid
- **Tablet (768px):** 2-column grid
- **Mobile (390px):** 1 or 2 column grid
- **Breakpoint:** ~768px switches to 2-col, ~480px to 1-col

## Implementation Notes
- Use `<section>` with the .tw-container class
- CSS grid: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`
- Icon uses the talentwale custom font (`font-icon` CSS var)
- Arrow icon (↗) at top-right of each card in red
- Since talentwale icons need the custom font, use SVG icons or lucide-react as fallback if font isn't loaded
- For icon-leadership: use a people/users icon; icon-management: briefcase; icon-executive: code/wrench; icon-operator: settings/cog
