# Benefits Sections Specification (Job Seeker + Employer)

## Overview
- **Target files:** `src/components/JobSeekerBenefits.tsx` and `src/components/EmployerBenefits.tsx`
- **Screenshot:** `docs/design-references/middle-sections.png`
- **Interaction model:** static

## Job Seeker Benefits (first benefits section)

### DOM Structure
```
<section class="benefits-section"> (note: original HTML has typo "secrtion" — use "section")
  div.container
    div.benefits-wrapper.jobseeker-wrapper
      background-image: url("/images/banner-jobseeker.png") right center no-repeat
      background-size: cover or 50% auto
      div.benefits-content
        div.benefits-hedding (scroll-reveal)
          h2.section-title "Turn Your Skills Into Opportunities"
          p.section-description "Discover a platform built to connect you with the right employers, faster and smarter."
        div.benefits-list (scroll-reveal)
          h3.section-subtitle "Why Join Us?"
          ul (bullet list)
            li: "Access Diverse Opportunities across leading industries..."
            li: "Apply with Ease using our intuitive, mobile-friendly interface."
            li: "Showcase Your Profile with a professional, standout resume."
            li: "Get Tailored Job Matches designed to fit your career goals."
            li: "Connect Directly With Employers for a faster, smoother hiring journey."
        button.btn-right-icons.btn.btn-secondary "Know More ↗"
```

### Key Styles for .benefits-wrapper.jobseeker-wrapper
- background-image: url("/images/banner-jobseeker.png") (EXTERNAL: https://talentwale.com/static/media/banner-jobseeker.9fead42596fc4d662de6.png)
- background-position: right center
- background-repeat: no-repeat
- background-size: ~50% auto (image fills right half)
- min-height: ~500px
- padding: 60px 0
- border-radius: 20px (inner wrapper)

### Content positioning
- Content on LEFT side, image on RIGHT
- .benefits-content: max-width ~50% of container

### Typography
- h2.section-title: 36px, 400, #111111
- p.section-description: 14px, #666666
- h3.section-subtitle: 20px, 600, #111111
- ul li: 14px, #333333, 24px line-height
- li b: font-weight 700

### "Know More" button
- background: #111111
- color: #ffffff
- border-radius: 5px
- padding: 10px 24px
- has arrow icon (i.icon.icon-arrow-up-right) after text

---

## Employer Benefits (second benefits section)

### Heading: "Hire the Right Talent, Faster and Smarter"
### Description: "Empower your hiring with intelligent tools, targeted filters, and a pool of pre-qualified candidates ready to contribute."
### Subtitle: "Why Choose Us?"
### List items:
- "Access Qualified Talent Instantly from diverse industries and skill levels."
- "Streamline Your Hiring with an efficient, end-to-end recruitment process."
- "Boost Your Employer Brand with customizable, standout company profiles."
- "Recruit Cost-Effectively with solutions tailored to your hiring needs."
- "Simplify Communication & Scheduling for a smoother candidate experience."

### Difference from Job Seeker:
- Background image: url("/images/banner-employers.png") (EXTERNAL: https://talentwale.com/static/media/banner-employers.6c03f4c05b405f970b2f.png)
- Image on LEFT side, content on RIGHT (mirrored layout)
- .benefits-wrapper class: employers-wrapper

---

## Both sections use:
- External image URLs (saved locally if available, fallback to CDN URL)
- Padding: ~80px top/bottom
- Container: max-width 1260px
- Section background: white

## Responsive Behavior
- **Desktop:** 2-column (content 50%, image 50%)
- **Mobile:** single column, image hidden or shown above content
- **Breakpoint:** ~768px

## Implementation Notes
- For banner-jobseeker.png: use `https://talentwale.com/static/media/banner-jobseeker.9fead42596fc4d662de6.png` as fallback
- For banner-employers.png: use `https://talentwale.com/static/media/banner-employers.6c03f4c05b405f970b2f.png` as fallback
- These can be used directly as CSS background-image URLs
- Keep both components in a single file for simplicity
