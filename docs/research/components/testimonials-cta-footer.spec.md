# Testimonials, Career CTA & Footer Specification

## Overview
- **Target files:**
  - `src/components/TestimonialsSection.tsx`
  - `src/components/CareerCTA.tsx`
  - `src/components/Footer.tsx`
- **Screenshot:** `docs/design-references/footer-section.png`
- **Interaction model:** Testimonials = auto-play carousel; CTA and Footer = static

---

## Testimonials Section

### DOM Structure
```
section.testimonials-section
  background-image: url("/images/bg-shape-line-profile.svg")
  padding: 40px 0 110px
  div.container
    h2 "What our Customers say"
    div.testimonials-carousel (slick slider, 1 item visible at a time)
      div.testimonial-item
        div.testimonial-quote-wrapper
          p.quote-text (large quote text)
          div.testimonial-author
            img.testimonial-image (company logo, circular, ~80px)
            div
              p.author-name (bold)
              p.author-role (secondary)
```

### Testimonial Data (6 items)
1. Quote: "As a large-scale bakery and food manufacturing company, we needed people with a blend of production discipline and food safety awareness. TalentWale helped us identify candidates who had hands-on experience in bakery product manufacturing, packaging, and quality assurance. The portal made hiring much smoother and truly understands the food industry's unique workforce needs."
   Person: Mr. Jagdish | Role: General Manager, Kanhai Foods Ltd.
   Image: /images/testimonials/kanhai-foods.jpg

2. Quote: "Our company is involved in precision engineering and fabrication work, where accuracy and on-site experience matter the most. TalentWale made it easy to find candidates who were skilled in machine assembly, welding, and toolroom operations. It's a powerful platform that aligns engineering manpower with the exact technical requirements of our industry."
   Person: [Conquest Engineering Rep] | Role: Conquest Engineering Private Limited
   Image: /images/testimonials/conquest-engineering.jpg

3. Quote: (Multiplast Polymers testimonial about plastic manufacturing hiring)
   Person: [MP Rep] | Role: Multiplast Polymer Private Limited
   Image: /images/testimonials/multiplast-polymers.jpg

4. Quote: (Flavaroma testimonial)
   Person: [Flavaroma Rep] | Role: Flavaroma Flavours & Fragrances Pvt. Ltd.
   Image: /images/testimonials/flavaroma-flavours.jpg

5. Quote: (Heavy Metal & Tubes testimonial)
   Person: [HMT Rep] | Role: Heavy Metal & Tubes (India) Pvt. Ltd.
   Image: /images/testimonials/heavy-metal-tubes.jpg

6. Quote: (Siskon Ventures testimonial)
   Person: [SV Rep] | Role: Siskon Ventures Pvt. Ltd.
   Image: /images/testimonials/siskon-ventures.jpg

### Key Styles
- section padding: 40px 0 110px
- background-image: url("/images/bg-shape-line-profile.svg")
- h2: 36px, 400, #111111
- Quote text: 16px, italic or normal, #333333, 28px line-height, wrapped in " " quotes
- Company image: 80px × 80px, border-radius: 50%, object-fit: cover
- Author name: 16px, 600, #111111
- Author role: 14px, #666666

### Carousel behavior
- Auto-play every 4s, infinite loop
- Manual prev/next arrows
- Use CSS-only approach: show one at a time with opacity/transform transitions
- Or implement as simple auto-cycling with useState

---

## Career CTA Section

### DOM Structure
```
section.career-opportunities-section
  padding: 40px 0 110px
  div.career-opportunities-wrapper
    background-image: url("https://talentwale.com/static/media/banner-career-opportunities.c6d0d8ecef8c55ce2b39.png")
    background-size: cover; background-position: center
    border-radius: 20px
    padding: ~60px
    div.container
      h2 "Create your free job profile on talentwale.com today and unlock exclusive career opportunities pursued by industry peers"
      button.btn.btn-secondary "Register Now ↗"
```

### Key Styles
- Background image: centered cover image (blue/professional photo)
- H2: 36px, 400, #ffffff or dark depending on image overlay
- Button: "Register Now" with arrow icon
- The wrapper has a dark overlay or the image is naturally darker on text area

---

## Footer

### DOM Structure
```
footer.site-footer
  div.container
    div.footer-top (flex row, 2 columns)
      div.quick-link-industries
        h3 "Jobs by Industries"
        ul.quick-links (12 industry links)
      div.quick-link-places
        h3 "Jobs by Locations"
        ul.quick-links (10 city links)
    div.footer-bottom (flex row, 3 columns)
      div.footer-social-media-links
        a.footer-logo → img (talentwale-logo.svg, 218×27)
        p.footer-desc "Welcome to India's first artificial intelligence-powered job platform designed exclusively for the manufacturing and industrial sectors."
        ul.social-media-links
          li a.linkedin-icon (LinkedIn)
          li a.instagram-icon (Instagram)
          li a.facebook-icon (Facebook)
          li a.youtube-icon (YouTube)
      div.other-links
        h3 "Useful Links"
        ul
          li a "About us"
          li a "Terms & Conditions"
          li a "Privacy Policy"
          li a "Contact us"
          li a "For Agencies ↗"
      div.footer-playstore-wrapper
        div.footer-playstore-employer
          h4 "For Employers : Hire on the go"
          p "Get real time updates on our App"
          img playStore.svg (135×40)
          img appStore.svg (135×40)
        div.footer-playstore-candidate
          h4 "For Candidates : Apply on the go"
          p "Get real time updates on our App"
          img playStore.svg (135×40)
          img appStore.svg (135×40)
    p.copyright "© 2026 talentwale.com. All rights reserved by BIZBNI Ventures Pvt. Ltd."
```

### Industries Links (footer)
Engineering, Metal, Textile, Plastic, Food Processing, Chemicals, Electronics, Pharmaceutical, Packaging, Electricals, Casting & Foundry, Cement

### Location Links (footer)
Jobs in Ahmedabad, Jobs in Dahod, Jobs in Gandhinagar, Jobs in Mumbai City, Jobs in New Delhi, Jobs in Raipur, Jobs in Rajkot, Jobs in Surat, Jobs in Thane, Jobs in Udaipur

### Social Links
- LinkedIn: https://www.linkedin.com/company/talentwale/
- Instagram: https://www.instagram.com/talentwale.official/
- Facebook: https://www.facebook.com/talentwale.official
- YouTube: https://www.youtube.com/@TalentwaleOfficial

### Social icons
- The site uses a sprite image (social-media-icons.png) for social icons
- Use Lucide icons or inline SVGs for simplicity: LinkedIn, Instagram, Facebook, YouTube

### Footer Styles
- footer background: white or very light grey
- Border top: 1px solid #dddddd
- Padding: 40px 0 20px
- h3: 16px, 600, #111111
- Links: 14px, #666666, hover: #263291
- Footer description text: 14px, #666666
- Copyright: 12px, #999999, center aligned

### Assets for Footer
- Logo: /images/talentwale-logo.svg
- Play Store: /images/playStore.svg (EXTERNAL: https://talentwale.com/assets/images/playStore.svg)
- App Store: /images/appStore.svg (EXTERNAL: https://talentwale.com/assets/images/appStore.svg)

## Responsive (Footer)
- **Desktop:** footer-top = 2 cols, footer-bottom = 3 cols
- **Mobile:** all stacked single column
