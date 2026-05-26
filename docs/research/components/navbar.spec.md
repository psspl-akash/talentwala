# Navbar Specification

## Overview
- **Target file:** `src/components/Navbar.tsx`
- **Screenshot:** `docs/design-references/hero-section.png` (top of page)
- **Interaction model:** static (sticky header, dropdown menus on hover)

## DOM Structure
```
header.landing-header (sticky, full-width)
  div.container (max-width 1260px)
    nav.navbar.navbar-expand-lg (flex row, height 76px)
      span.header-logo (navbar-brand)
        a[href="/"]
          img (talentwale-logo.svg, 218×27px)
      button.navbar-toggler (mobile only, hamburger)
      div.navbar-collapse
        div (nav items left)
          a.nav-link.dropdown-toggle "For Employers"
          a.nav-link.dropdown-toggle "For Candidates"
        div (nav buttons right, ms-auto)
          button.btn.btn-outline-primary "Post a Job"
          button.btn.btn-secondary "Login"
```

## Computed Styles

### header.landing-header
- position: sticky
- top: 0px
- background: #ffffff
- box-shadow: rgba(0,0,0,0.1) 0px 4px 10px 0px
- z-index: 1000
- width: 100%
- display: block

### nav
- display: flex
- flex-direction: row
- align-items: center
- padding: 15px 0
- height: 76px
- background: transparent

### Logo img
- width: 218px
- height: 27px

### .nav-link
- font-size: 14px
- color: #333333
- line-height: 24px
- padding: 8px 12px

### "Post a Job" button
- background: transparent
- color: #263291
- border: 1px solid #263291
- border-radius: 5px
- padding: 6px 16px
- font-size: 14px
- font-weight: 600

### "Login" button
- background: #111111
- color: #ffffff
- border: 1px solid #111111
- border-radius: 5px
- padding: 6px 16px
- font-size: 14px
- font-weight: 600

## States & Behaviors

### Always sticky
- No scroll-triggered state change — header is always white with shadow

### Mobile hamburger
- Below lg breakpoint (~992px): nav links collapse
- Hamburger button appears
- Clicking opens dropdown nav

## Assets
- Logo: `public/images/talentwale-logo.svg`

## Text Content
- Nav links: "For Employers" (dropdown), "For Candidates" (dropdown)
- Buttons: "Post a Job", "Login"

## Responsive Behavior
- **Desktop (1440px):** full nav row with all items visible
- **Mobile (390px):** hamburger collapses nav links, logo + hamburger visible
- **Breakpoint:** ~992px (Bootstrap lg)

## Implementation Notes
- Use `<header>` element with `position: sticky top-0 z-[1000]`
- Container: max-w-[1260px] mx-auto px-3
- Flex row between logo and nav items
- On mobile: show hamburger toggle, hide nav items by default
- "For Employers" and "For Candidates" have dropdown arrows but dropdowns are out of scope — render as plain links
