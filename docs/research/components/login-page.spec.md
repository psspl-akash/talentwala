# Login Page Specification
- **Route:** `src/app/login/page.tsx`
- **Title:** Candidate Login | Talentwale
- **Screenshot:** `docs/design-references/page-login.png`

## Layout
2-column, full-height section. Background: `linear-gradient(rgba(238,240,255,0.5) 29%, rgba(238,240,255,0) 50%)`.

```
section (min-height: 100vh, display:flex, align-items:center)
  div.container
    div (2-col grid: col-xl-6 each)
      LEFT COLUMN — banner with floating tag images
      RIGHT COLUMN — login card
```

## Left Column
- `h1` "Jobs for Freshers & Professionals" — 36px, #263291, text-center
- Banner image: `/images/banner-image.png` — clipped oval, ~280px wide
- 4 floating tag images positioned around the banner:
  - `/images/form-icons/form-image-industry.png` — top-left, absolute
  - `/images/form-icons/form-image-job-applications.png` — left-center, absolute, green pill
  - `/images/form-icons/form-image-verified-job.png` — bottom-left, absolute, blue pill
  - `/images/form-icons/form-image-resume-upload.png` — bottom-right, absolute, purple pill
- Wrap in `position: relative` container

## Right Column — Login Card
White card, border-radius: 10px, padding: 40px, box-shadow: rgba(38,50,145,0.1) 0px 4px 20px.

```
h2 "Login" — 24px, 600, #263291, text-center, mb-4

Tabs (2 tabs):
  "I'm an Employer" (inactive: color #666, border-bottom: 2px transparent)
  "I'm a Candidate" (active: color #263291, border-bottom: 2px solid #263291)
  — tabs are underline style, no box, side by side centered

Active tab content (same for both tabs):
  label "Enter your mobile number *"
  Input group:
    — India flag emoji + "+91" prefix (left side)
    — tel input, placeholder "Enter phone number"
    — full-width, border-bottom: 1px solid #dddddd, no outer border (underline style)
  
  Captcha row (flex row, gap 8px):
    — Display box showing scrambled digits (e.g. "7538") — gray bg, monospace font
    — Refresh icon button
    — Input: placeholder "Enter captcha", number type
  
  Terms text (12px, #666666, mt-2):
    'By clicking "Submit", you agree to Talentwale's Terms, Privacy Policy, Data Protection & Consent Policy, and the DPDP Act, 2023...'
  
  Button "Submit":
    background: #eb212d, color: white, width: 100%, border-radius: 5px, padding: 12px
    font-size: 16px, font-weight: 600
```

## Key Styles
- Section bg: `linear-gradient(rgba(238,240,255,0.5) 29.38%, rgba(238,240,255,0) 50.09%)`
- Card: white, border-radius 10px, box-shadow: rgba(38,50,145,0.1) 0 4px 20px
- Active tab underline: 2px solid #263291
- Submit button: `#eb212d` background, full-width
- Captcha display box: background #f5f5f5, border: 1px solid #ddd, padding 8px 16px, font-family monospace
- Mobile input: underline style (border-bottom only)

## State (useState)
- `activeTab: 'employer' | 'candidate'` — default 'candidate'
- `phone: string`
- `captchaInput: string`
- `captchaValue: string` — random 4-digit string generated on mount/refresh

## Notes
- Navbar is the same shared `<Navbar />` component
- Footer is NOT shown on login page (just navbar + form section)
- Use `"use client"` directive
- The captcha is visual only (no real validation needed for clone)
