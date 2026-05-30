# Contact Us Page Specification
- **Route:** `src/app/contact-us/page.tsx`
- **Title:** Contact Us | We're Here to Help!
- **Screenshot:** `docs/design-references/page-contact.png`

## Layout
```
Navbar
section.contact-hero (dark blue banner, padding 80px 0)
  h1 "Contact Us" — white, 48px, center
section.contact-form-section (padding 60px 0)
  div.container (max-width 900px, mx-auto)
    div (2-col grid: 60% form, 40% help card)
      LEFT: form
      RIGHT: "We're Here to Help!" card with illustration
Footer
```

## Hero Banner
- Background: #263291 gradient or solid dark blue, with a faded background image (customer support person)
- h1 "Contact Us" — white, centered

## Left — Contact Form Card
White card, border-radius 10px, padding 32px, box-shadow rgba(38,50,145,0.1) 0 4px 20px.

```
h2 "Let's Get In Touch!" — 24px, 600, #111111, mb-4

Fields (underline style — border-bottom only):
  Full Name *           — text, placeholder "Enter full name"
  Email Address *       — email, placeholder "Enter email address"
  Phone Number *        — tel with +91 prefix, placeholder "Enter phone number"
  Message               — textarea, 4 rows, placeholder "Write your message..."

Button "Send Message"
  bg #263291, color white, border-radius 5px, padding 12px 32px
  width: fit-content (not full-width)
```

## Right — Help Card
White card, border-radius 10px, padding 32px, box-shadow same.

```
h3 "We're Here to Help!" — 20px, 600, #263291, text-center
illustration image — support agent with headset (use a simple placeholder SVG or icon if no image)
  Use: inline SVG of a customer support agent face
  OR: just a large 💬 emoji / support icon in blue circle
```

## Key Styles
- Hero: bg #263291, text white, padding 80px 0
- Form labels: 14px, 500, #111111
- Underline inputs: border-bottom: 1px solid #dddddd, no box, focus: border-bottom #263291
- Textarea: same underline style, min-height 100px
- Send Message button: bg #263291, white text

## Notes
- `"use client"` for form state
- Simple form with useState for each field
- No real submission needed
