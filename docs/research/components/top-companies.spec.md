# Top Companies & Popular Companies Specification

## Overview
- **Target files:**
  - `src/components/PopularCompanies.tsx`
  - `src/components/TopCompanies.tsx`
- **Screenshots:** `docs/design-references/middle-sections.png`, `docs/design-references/bottom-sections.png`
- **Interaction model:** click-driven tab switching (Top Companies section)

---

## Popular Companies Section

### DOM Structure
```
section.popular-companies-section
  background-image: url("/images/bg-shape-full-line.svg")
  padding: 40px 0
  div.container
    h2 "Discover jobs across popular companies"
    p "Select a company to explore all available opportunities!"
    div.companies-list (grid or flex-wrap of company cards)
      div.companies-list-items (each company card)
        img (company logo, ~120×60px, object-fit contain)
        div
          p.company-name
          p.company-jobs "X Jobs / Y Vacancies"
```

### Companies List (from page data)
1. Themis Automation Private Limited — 10 Jobs / 19 Vacancies
2. Heavy Metal & Tubes (India) Pvt. Ltd. — 7 Jobs / 20 Vacancies (img: /images/companies/heavy-metal-tubes.jpg)
3. Siskon Ventures Pvt. Ltd. — 7 Jobs / 11 Vacancies (img: /images/companies/siskon-ventures.jpg)
4. Multiplast Polymer Private Limited — 7 Jobs / 7 Vacancies (img: /images/companies/multiplast-polymer.jpg)
5. Alteem Tech Pvt Ltd — 6 Jobs / 13 Vacancies
6. Kanhai Foods Limited — 6 Jobs / 8 Vacancies (img: /images/companies/kanhai-foods.jpg)
7. Flavaroma Flavours & Fragrances Pvt. Ltd. — 6 Jobs / 6 Vacancies
8. Ktex Nonwovens Pvt Ltd — 5 Jobs / 10 Vacancies
9. Yash Filters Private Limited — 4 Jobs / 7 Vacancies (img: /images/companies/yash-filters.png)
10. Aashi Group — 3 Jobs / 6 Vacancies
11. Conquest Engineering Private Limited — 3 Jobs / 5 Vacancies
12. SHRIKE INTERNATIONAL — 3 Jobs / 3 Vacancies
13. Akar Industries — 3 Jobs / 3 Vacancies
14. Unison Controls Pvt Ltd — 2 Jobs / 35 Vacancies

### Key Styles
- background-image on section: bg-shape-full-line.svg
- Card: white, border-radius 10px, padding 16px, border 1px solid #dddddd
- Company logo: max-width 160px, max-height 60px, object-fit contain
- Company name: 14px, 500, #111111
- Jobs/vacancies count: 12px, #666666

---

## Top Companies Section

### DOM Structure
```
section.top-companies-section
  padding: 40px 0
  div.container
    h2 "Top companies trust us"
    div.tab-wrapper (3 tab buttons)
      button "Large Scale Industries" (active = blue bg)
      button "Medium Scale Industries"
      button "Small Scale Industries"
    div.companies-display (company logos for selected tab)
      div.company-icon (×N logos per tab)
        img (company logo)
```

### Tab Content

**Large Scale Industries** — "Actively hiring for 29 Jobs / 54 Vacancies"
Company logos: Agile Machineries, Clean Combustion, Metal Products, Parth Equipment, Globe Star Engineers, NuGen Machineries, Acro Tech Centre, CTM Technical Textiles, Parasmani Engineering, Bronco Buildwell

**Medium Scale Industries** — "Actively hiring for 107 Jobs / 532 Vacancies"
(Use same logos as fallback data)

**Small Scale Industries** — "Actively hiring for 102 Jobs / 187 Vacancies"
(Use same logos as fallback data)

### Company Logos (locally downloaded)
- /images/companies/agile-machineries.jpg
- /images/companies/clean-combustion.png
- /images/companies/metal-products.png
- /images/companies/parth-equipment.png
- /images/companies/globe-star-engineers.jpg
- /images/companies/nugen-machineries.png
- /images/companies/acro-tech.png
- /images/companies/ctm-textiles.png
- /images/companies/parasmani-engineering.jpeg
- /images/companies/bronco-buildwell.png
- /images/companies/kanhai-foods.jpg
- /images/companies/multiplast-polymer.jpg
- /images/companies/heavy-metal-tubes.jpg
- /images/companies/yash-filters.png
- /images/companies/siskon-ventures.jpg

### Tab Styles
- Active tab: background #263291, color #ffffff, border-radius 5px
- Inactive tab: background transparent, color #666666, border 1px solid #dddddd
- Tab button padding: 8px 20px, font-size 14px

### Company Logo Card
- White card, border-radius 10px, border 1px solid #dddddd
- Padding 16px
- Logo: max-height 60px, object-fit contain

### Interaction Model: click-driven tab switching
- useState for activeTab ('large' | 'medium' | 'small')
- Show/hide company grids based on activeTab
- Simple instant switch (no animation needed)

## Responsive Behavior
- Tabs: wrap on mobile
- Company logos: 3-4 col grid → 2 col → 1 col on mobile
