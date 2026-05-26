# Talentwale.com — Page Topology

## Page Structure

```
<body>
  <header class="landing-header">          ← sticky, z-index 1000, always white + shadow
    <nav class="navbar navbar-expand-lg">
      logo | For Employers | For Candidates | Post a Job (outline) | Login (dark)
  </header>

  <main>
    1. <section.homepage-banner-section>    ← Hero: 2-col grid
    2. <section.job-seeker-search-section>  ← Search form
    3. <section.featured-role-section>      ← 4 role cards
    4. <section.industries-section>         ← Auto-scroll marquee
    5. <section.latest-jobs-section>        ← Tab filter + job cards
    6. <secrtion.benefits-section>          ← Job Seeker benefits (typo in HTML!)
    7. <section.popular-companies-section>  ← Company list + bg shape
    8. <secrtion.benefits-section>          ← Employer benefits (typo in HTML!)
    9. <section.top-companies-section>      ← Scale tabs + company logos
    10. <section.testimonials-section>       ← Customer testimonials carousel
    11. <section.career-opportunities-section> ← Register CTA
  </main>

  <footer class="site-footer">             ← Links + social + app download
  
  <a.helpline-link>                         ← Fixed helpline phone button
</body>
```

## Section Details

### 1. Hero Banner (homepage-banner-section)
- Background: SVG shape at right (`home-banner-bg-shape.svg`)
- Layout: Bootstrap 2-col row (col-xl-6 each), padding: 50px 0
- Left: h1 title + multi-step industry wizard
- Right: banner-image.png (370×540px) with 4 floating tag overlays
- Container: max-width 1260px

### 2. Job Seeker Search (job-seeker-search-section)
- Background: `linear-gradient(rgb(238,240,255), rgba(238,240,255,0) 50%)`
- Padding: 48px 0
- Centered h2 heading with red accent span
- White card search form: company/skills | industry | location | Search button
- Form box-shadow: rgba(38,50,145,0.2) 0px 24px 50px 0px

### 3. Featured Roles (featured-role-section)
- No background, padding: 30px 0
- 4-column CSS grid with gap 16px
- Each card: white, border-radius 20px, box-shadow, 297×104px
- Icon: colored gradient circle (54×54px) with talentwale icon font
- 4 themes: purple, blue, orange, green

### 4. Industries (industries-section)
- Padding: 40px 0 120px (extra bottom for next section overlap)
- Heading: "Industries work for you" 36px
- Infinite marquee rows of industry items (each: image + name)
- Fades out to white at bottom with gradient overlay
- Pagination dots

### 5. Latest Jobs (latest-jobs-section)
- Padding: 40px 0
- Heading: "Latest Jobs" + "Popular Departments" tabs
- Department filter as slick carousel (many tabs)
- Job cards below in grid

### 6. Job Seeker Benefits (benefits-section — first)
- Background image: `banner-jobseeker.png` on right side
- 2-col layout: left=content, right=image
- Heading: "Turn Your Skills Into Opportunities" (h2)
- Description + bulleted list (Why Join Us?)
- CTA button: "Know More"

### 7. Popular Companies (popular-companies-section)
- Background: `bg-shape-full-line.svg`
- Padding: 40px 0
- Heading + subtitle
- Company cards: logo + name + jobs/vacancies count

### 8. Employer Benefits (benefits-section — second)
- Background image: `banner-employers.png` on left side
- 2-col layout: right=content, left=image
- Heading: "Hire the Right Talent, Faster and Smarter" (h2)
- Description + bulleted list (Why Choose Us?)
- CTA button: "Know More"

### 9. Top Companies (top-companies-section)
- Padding: 40px 0
- Heading: "Top companies trust us"
- 3 tabs: Large Scale / Medium Scale / Small Scale Industries
- Carousel of company logo images per tab

### 10. Testimonials (testimonials-section)
- Background: `bg-shape-line-profile.svg`
- Padding: 40px 0 110px
- Heading: "What our Customers say"
- Slick carousel: company image circle + quote + person name + role

### 11. Career CTA (career-opportunities-section)
- Padding: 40px 0 110px
- Background image: `banner-career-opportunities.png`
- Large h2 heading
- "Register Now" button

## Z-Index Layers
- Header: z-index 1000 (always on top)
- Main content: default stacking
- Helpline button: fixed, bottom right

## Container System
- Bootstrap container: max-width 1260px (at xl), padding 0 12px
- Sections are full-width, containers constrain content

## Color Palette
- Brand blue: #263291 (rgb(38,50,145))
- Brand red: #EB212D (rgb(235,33,45))
- Body text: #333333
- Secondary text: #666666
- Dark headings: #111111
- Light blue bg: #EEF0FF (rgb(238,240,255))
- Green gradient: rgb(118,186,97)
- Teal gradient: rgb(30,112,153) to rgba(50,187,255,0.7)
- Purple gradient (Leadership): rgb(165,61,255) → rgb(195,124,255)
- Blue gradient (Management): rgb(58,141,255) → rgb(93,183,255)
- Orange gradient (Executive): rgb(255,138,74) → rgb(255,180,120)
- Green gradient (Operator): rgb(99,169,58) → rgb(127,200,90)
- Sponsored tag: linear-gradient(90deg, #263291, #EB212D)
