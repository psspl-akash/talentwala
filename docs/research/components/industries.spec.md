# Industries Section Specification

## Overview
- **Target file:** `src/components/IndustriesSection.tsx`
- **Screenshot:** `docs/design-references/middle-sections.png`
- **Interaction model:** auto-scroll marquee (infinite horizontal scroll)

## DOM Structure
```
section.industries-section (padding 40px 0 120px)
  div.container
    h2 "Industries work for you"
    div.industries-marquee-wrapper (overflow hidden)
      div.industries-track (flex row, animates translateX)
        — repeats industry items × 3 for seamless loop
    div.industry-tag (fade-out gradient at bottom)
    div.pagination-dots (5 dots)
```

Each industry item:
```
div.industries-items (inline-flex, flex-col, align-center)
  img (250×320px or similar, object-fit cover)
  span/p — industry name
```

## Computed Styles

### section.industries-section
- padding: 40px 0 120px
- background: transparent
- overflow: hidden (clip the marquee)

### h2
- font-size: 36px
- font-weight: 400
- color: #111111
- margin-bottom: 32px

### .industries-items
- display: flex
- flex-direction: column
- align-items: center
- gap: 8px
- cursor: pointer

### Industry item image
- width: ~100px; height: ~130px (displayed smaller than natural size)
- object-fit: cover or contain

### Fade gradient overlay at bottom
- background: linear-gradient(rgba(255,255,255,0), rgb(255,255,255))
- position: absolute; bottom: 0
- height: ~80px; width: 100%

## Industry List (25 items, displayed 3× for loop)
Paper, Leather, Jewellery, Construction, Automobile, Engineering, Metal, Textile, Plastic, Food Processing, Chemicals, Electronics, Pharmaceutical, Packaging, Electricals, Casting & Foundry, Cement, Mining, Petroleum, Renewable Energy, Appliances, Rubber, Furniture, Ceramics, Glass

## Asset Map (local files in public/images/industries/)
```
Paper → /images/industries/paper.png
Leather → /images/industries/leather.png
Jewellery → /images/industries/jewellery.png
Construction → /images/industries/construction.png
Automobile → /images/industries/automobile.png
Engineering → /images/industries/engineering.png
Metal → /images/industries/metal.png
Textile → /images/industries/textile.png
Plastic → /images/industries/plastic.png
Food Processing → /images/industries/food-processing.png
Chemicals → /images/industries/chemicals.png
Electronics → /images/industries/electronics.jpg
Pharmaceutical → /images/industries/pharmaceutical.png
Packaging → /images/industries/packaging.png
Electricals → /images/industries/electricals.png
Casting & Foundry → /images/industries/casting-foundry.png
Cement → /images/industries/cement.png
Mining → /images/industries/mining.png
Petroleum → /images/industries/petroleum.png
Renewable Energy → /images/industries/renewable-energy.png
Appliances → /images/industries/appliances.png
Rubber → /images/industries/rubber.png
Furniture → /images/industries/furniture.jpg
Ceramics → /images/industries/ceramics.png
Glass → /images/industries/glass.png
```

## Animation

### Marquee CSS keyframe
```css
@keyframes marquee-scroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-33.333%); }
}
```
- Duration: ~30s linear infinite
- The track contains 3× the items so -33.33% loops perfectly
- Pause on hover

## Responsive Behavior
- **Desktop:** horizontal marquee, items visible ~8-10 at a time
- **Mobile:** same marquee, smaller items

## Implementation Notes
- Duplicate the industry array 3× inside the scrolling track
- CSS animation on the track container
- Wrap in `overflow-hidden` container
- Bottom white fade gradient uses absolute positioning
- Pagination dots are decorative (5 dots, first one active/filled)
- No click handler needed (link to /industries page out of scope)
