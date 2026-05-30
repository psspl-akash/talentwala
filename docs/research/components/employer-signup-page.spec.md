# Employer Signup Page Specification
- **Route:** `src/app/employer-signup/page.tsx`
- **Title:** Create Your Free Employer Account on Talentwale
- **Screenshot:** `docs/design-references/page-employer-signup.png`

## Layout
Full-page centered layout. Background: `linear-gradient(rgba(238,240,255,0.5) 29%, rgba(238,240,255,0) 50%)`. Right-side has the same SVG art (`home-banner-bg-shape.svg`).

```
Navbar (shared)
section (min-height: 100vh, padding: 40px 0)
  div.container
    3-step progress bar at top
    Centered form card (max-width: 700px, mx-auto)
```

## 3-Step Progress Bar
```
div (flex row, justify-center, gap between steps, mb-8)
  Step 1: circle (filled #263291) + label "Create Employer Account"  ← ACTIVE
  ——— line ———
  Step 2: circle (empty, border #ddd) + label "Register Company"
  ——— line ———
  Step 3: circle (empty, border #ddd) + label "Post Your First Job"
```
- Active step circle: 32px, bg #263291, white dot inside
- Inactive step circle: 32px, border 2px solid #dddddd, empty
- Connecting line: flex-1, height 1px, bg #dddddd, self-center

## Form Card
White card, border-radius: 10px, padding: 40px, box-shadow: rgba(38,50,145,0.1) 0 4px 20px.

```
h2 "Create a free employer account" — 24px, 600, #263291, text-center, mb-6

Form fields (each with label + underline input):
  Full Name *                — text input, placeholder "Enter authorized company representative name"
  Your Current Role/Designation * — select dropdown, placeholder "Select your current role/designation"
    Options: HR Manager, Recruiter, Director/CEO, Operations Manager, Other
  Email Address *            — email input, placeholder "employer@companydomain.com"
  Phone Number *             — tel input with India flag +91 prefix (underline style)
    helper: "Select country flag and enter phone number."
  Password *                 — password input, placeholder "Your password"
  Confirm Password *         — password input, placeholder "Confirm your password"

Terms text (12px, #666):
  'By clicking "Get Started", you agree to the talentwale.com Employer Terms of Use, Data Protection & Consent Policy, Privacy Policy, and the DPDP Act, 2023...'

Button "Get Started"
  background: #eb212d, color: white, border-radius: 5px, padding: 12px 32px
  font-size: 16px, font-weight: 600
```

## Input Style (all fields)
- No box border — only `border-bottom: 1px solid #dddddd`
- Focused: border-bottom color #263291
- Label: 14px, font-weight 500, color #111111, mb-1
- Required asterisk: color #eb212d
- Input font-size: 14px, color #333333

## Key Styles
- Background SVG: same `home-banner-bg-shape.svg` at top-right (opacity 0.3 or full)
- Card max-width: 700px, centered
- Section padding: 60px 0

## State
- `step: 1 | 2 | 3` — default 1 (only step 1 rendered for clone)
- All form fields as controlled inputs

## Notes
- Use `"use client"` directive
- Only render Step 1 form (no need to build steps 2+3 for the clone)
- Footer NOT shown on this page
