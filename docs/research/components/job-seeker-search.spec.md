# Job Seeker Search Section Specification

## Overview
- **Target file:** `src/components/JobSeekerSearch.tsx`
- **Screenshot:** `docs/design-references/hero-section.png` (section below hero)
- **Interaction model:** static (search form, no live data)

## DOM Structure
```
section.job-seeker-search-section (full-width)
  background: gradient top-to-fade
  padding: 48px 0
  div.container (max-width 1260px)
    div.job-seeker-search-wrapper
      h2.job-seeker-search-title
        "Your dream job in "
        span.text-orange "Manufacturing Industry"
        " is just a step away."
      div.job-seeker-search-form (white card, flex row)
        div.common-search-select.job-seeker-search-skills (left, flex icon+input)
          — search icon + "Select companies / skills / designations"
        div.common-search-select (middle)
          — "Select industries"
        div.common-search-select.border-0 (middle)
          — "Select locations"
        button.btn.btn-primary "Search"
```

## Computed Styles

### section
- background-image: linear-gradient(rgb(238,240,255), rgba(238,240,255,0) 50%)
- padding: 48px 0

### h2.job-seeker-search-title
- font-size: 36px
- font-weight: 400
- color: #111111
- line-height: 43.2px
- margin-bottom: 20px (approx)

### span.text-orange
- color: #eb212d

### .job-seeker-search-form (white card)
- display: flex
- flex-direction: row
- align-items: center
- justify-content: space-between
- padding: 18px 40px
- background: #ffffff
- border-radius: 10px
- box-shadow: rgba(38,50,145,0.2) 0px 24px 50px 0px
- height: 88px

### .common-search-select (each filter column)
- display: flex / block
- padding: 0 25px 0 0
- border-right: 1px solid #dddddd (except last)
- width: ~464px (skills), ~226px (industry), ~225px (location)

### Search button
- background: #263291
- color: #ffffff
- border: 1px solid #263291
- border-radius: 5px
- padding: 0 20px
- height: 38px
- width: 130px
- font-size: 14px
- font-weight: 600

## States & Behaviors
- Static display — no live search functionality needed
- Placeholders shown in grey text

## Text Content
- H2: "Your dream job in " + red "Manufacturing Industry" + " is just a step away."
- Placeholder 1: "Select companies / skills / designations"
- Placeholder 2: "Select industries"
- Placeholder 3: "Select locations"
- Button: "Search"

## Responsive Behavior
- **Desktop:** horizontal flex row form
- **Mobile:** form stacks vertically, each filter full-width, button full-width
- **Breakpoint:** ~768px

## Implementation Notes
- Render as styled static form (no dropdown logic needed)
- Add a search/briefcase icon before the skills placeholder
- Each select column has a small label above the placeholder text
