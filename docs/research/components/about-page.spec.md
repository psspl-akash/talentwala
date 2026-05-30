# About Us Page Specification
- **Route:** `src/app/about-us/page.tsx`
- **Title:** Our Vision - Hire Smart & Grow Faster
- **Screenshots:** `docs/design-references/page-about.png`, `page-about-mid.png`

## Layout (top to bottom)
```
Navbar
1. Hero Banner — "About Us" dark blue banner
2. Why Us section — 2-col: text left, image right
3. What Makes Us Different — feature cards grid
4. Hire Smart, Grow Faster — 2-col: image left, text right
5. Your Vision, Our Platform — CTA section
6. FAQs — accordion
Footer
```

## 1. Hero Banner
- Background: dark blue (#263291) with a blurred team photo overlay
- h1 "About Us" — white, 48px, center, font-weight 400
- Padding: 80px 0

## 2. Why Us Section
```
section.why-us-section (padding 60px 0)
  div.container
    div (2-col: text 55%, image 45%)
      LEFT text:
        p "Why Us ?" — 14px, #eb212d (red), uppercase, mb-2
        h2 "Why Should You Choose Talentwale.com?" — 32px, 400, #111111
        p description: "Talentwale.com is India's exclusive recruitment portal dedicated to the manufacturing sector..."
      RIGHT image: team/factory image
```

## 3. What Makes Us Different
```
section.what-makes-us-section (padding 60px 0, bg #f8f9ff)
  h2 "What Makes Us Different?" — center, 32px
  div (grid 3-4 cols of feature cards)
    Each card:
      icon (circle gradient bg) + title + description
    Features:
    - "AI-Powered Matching" — smart algorithm
    - "Manufacturing Focus" — specialized for the sector
    - "Verified Employers" — pre-screened companies
    - "Faster Hiring" — streamlined process
    - "Expert Support" — dedicated team
    - "Cost Effective" — flexible pricing
```

## 4. Hire Smart, Grow Faster
```
section.hire-grow-section (padding 60px 0)
  div.container (2-col)
    LEFT image: team meeting photo
    RIGHT text:
      h2 "Hire Smart, Grow Faster" — 32px, 400, #111111
      p "Our team works closely with manufacturing companies..."
      bullet points or feature list
```

## 5. Your Vision, Our Platform (CTA)
```
section.our-platform-section (padding 60px 0, bg #263291)
  div.container (text-center)
    h2 "Your Vision, Our Platform" — white, 32px
    p "Partner With Talentwale" — white, 16px
    button "Get Started" — bg white, color #263291, border-radius 5px
```

## 6. FAQs
```
section.faqs-section (padding 60px 0)
  h2 "Frequently Asked Questions" — center, 32px
  Accordion items (3-4 FAQs):
    Q: "What is Talentwale?"
       A: "Talentwale is India's first AI-powered job portal for manufacturing industries..."
    Q: "How do I post a job?"
       A: "Create an employer account, verify your company, and post your first job..."
    Q: "Is it free to register?"
       A: "Registration is free. You need credits to post jobs and unlock candidates..."
    Q: "Which industries are covered?"
       A: "We cover all manufacturing sectors including Engineering, Textile, Food Processing, Chemicals..."
```

## Key Styles
- Hero: bg #263291, padding 80px 0, h1 white center
- Section headings: 32px, 400, #111111
- Red accent label: 14px, #eb212d, uppercase
- Feature card: white bg, border-radius 10px, padding 24px, shadow
- CTA section: bg #263291, white text
- FAQ accordion: border-bottom each item, arrow rotates on open

## Notes
- Use shared Navbar + Footer
- Use `"use client"` for FAQ accordion state
- Images: use placeholder colors/gradients if no specific images available
- Feature icons: use Lucide React icons in gradient circles
