# Hero Banner Specification

## Overview
- **Target file:** `src/components/HeroSection.tsx`
- **Screenshot:** `docs/design-references/hero-section.png`
- **Interaction model:** click-driven multi-step wizard (4 steps)

## DOM Structure
```
section.homepage-banner-section (full-width, height ~708px)
  background: SVG shape at right (home-banner-bg-shape.svg)
  padding: 50px 0
  div.container (max-width 1260px)
    div.row (flex, 2 columns)
      div.col-xl-6 (left)
        div.banner-content
          h1.banner-title.animation-left
            "India's #1 AI-Powered Job Platform for "
            span.text-orange "Manufacturing Sector."
          div.question-main-section.animation-left
            h3.question-title (20px, 600, #263291)
              "In which industry you are looking for job?"
            div.question-section-wrapper (flex, gap 10px, wraps)
              — industry pill buttons
            div.question-btns (flex, gap 20px, margin 40px 0 70px)
              button "Back"
              button "Next"
            div.question-tabs (flex, 4 step indicators)
              — tab dots/indicators showing current step
      div.col-xl-6 (right)
        div.home-banner-image.animation-right (370×540, relative)
          img.main-image.bg-clip-path (banner-image.png, 370×540)
          div.industry-tag.bg-cube-image (absolute, 100×100, frosted glass square)
            industry icon image (cycling)
          div.experience-tag.bg-cube-image (absolute, 100×100, frosted glass square)
            span.fade-in "10+ Years Experience"
          div.location-tag.bg-capsule-green (absolute, 180×48, green pill)
            span.fade-in "Mumbai"
          div.department-tag.bg-capsule-skyblue (absolute, 250×48, skyblue pill)
            span.fade-in "Procurement"
```

## Computed Styles

### section.homepage-banner-section
- padding: 50px 0
- background-image: url("/images/home-banner-bg-shape.svg")
- background-position: 100% 0px
- background-repeat: no-repeat
- background-size: auto
- position: relative

### h1.banner-title
- font-size: 48px
- font-weight: 500
- color: #263291
- line-height: 58px
- margin-bottom: 50px

### span.text-orange (inside h1)
- color: #eb212d

### h3.question-title
- font-size: 20px
- font-weight: 600
- color: #263291
- line-height: 26px
- margin-bottom: 30px

### Industry pill buttons
- display: inline-flex
- padding: ~8px 16px
- border-radius: 50px
- border: 1px solid #dddddd
- font-size: 14px
- cursor: pointer
- Selected state: background #263291, color white
- Unselected: background white

### .question-btns
- display: flex
- flex-direction: row
- align-items: center
- gap: 20px
- margin: 40px 0 70px

### div.home-banner-image
- width: 370px
- max-width: 370px
- position: relative
- height: 540px

### img.main-image (banner image)
- width: 370px
- height: 540px
- overflow: clip (clip-path applied)

### .industry-tag, .experience-tag (square frosted glass)
- width: 100px
- height: 100px
- position: absolute
- border-radius: 10px
- border: 1px solid #ffffff
- box-shadow: rgba(38,50,145,0.2) 0px 24px 50px 0px
- background: linear-gradient(rgba(255,255,255,0), rgb(255,255,255))
- overflow: hidden
- display: flex; align-items: center; justify-content: center
- font-size: 16px; font-weight: 600; color: #111111

### .location-tag (green pill)
- width: 180px; min-width: 180px
- height: 48px
- position: absolute
- border-radius: 50px
- border: 1px solid #ffffff
- box-shadow: rgba(38,50,145,0.2) 0px 24px 50px 0px
- background: linear-gradient(90deg, rgb(118,186,97), rgba(118,186,97,0.7))
- color: #ffffff
- font-size: 16px; font-weight: 600

### .department-tag (skyblue pill)
- width: 250px; min-width: 250px
- height: 48px
- position: absolute
- border-radius: 50px
- border: 1px solid #ffffff
- box-shadow: rgba(38,50,145,0.2) 0px 24px 50px 0px
- background: linear-gradient(90deg, rgba(50,187,255,0.7), rgb(30,112,153))
- color: #ffffff
- font-size: 16px; font-weight: 600

## Multi-Step Wizard Content

### Step 1 — Industry (shown by default)
- Question: "In which industry you are looking for job?"
- Pills: Engineering, Metal, Textile, Plastic, Food Processing, Chemicals, Other
- Floating tag: .industry-tag shows selected industry icon image

### Step 2 — Experience
- Question: "How many years of experience do you have?"
- Pills: Fresher (0 yrs), 1-3 Years, 3-5 Years, 5-10 Years, 10+ Years
- Floating tag: .experience-tag shows "10+ Years Experience"

### Step 3 — Location
- Question: "Which city are you looking for job in?"
- Pills: Mumbai, Delhi, Surat, Ahmedabad, Pune, Other
- Floating tag: .location-tag shows city name

### Step 4 — Department
- Question: "What is your department / functional area?"
- Pills: Production, Design, Sales, HR, Maintenance, Other
- Floating tag: .department-tag shows department name

## Floating Tag Positions (approximate, relative to .home-banner-image container)
- .industry-tag: top ~30px, left: -20px (left side of image)
- .experience-tag: bottom ~80px, right: -20px (right side)
- .location-tag: top: 200px, left: -70px
- .department-tag: bottom: 180px, right: -90px

## Assets
- Banner image: `public/images/banner-image.png`
- Background SVG: `public/images/home-banner-bg-shape.svg`
- Industry icon (step 1): `public/images/form-icons/industries-engineering.svg`

## Text Content
- H1: "India's #1 AI-Powered Job Platform for " + red "Manufacturing Sector."
- Step titles as listed above
- Back / Next buttons

## Responsive Behavior
- **Desktop:** 2-column, left=content, right=image
- **Mobile (390px):** single column, content on top, image hidden or below
- **Breakpoint:** ~768px (md) stacks to single column

## Implementation Notes
- The wizard is a React state machine: currentStep (1-4), selectedValues
- Back button hides on step 1, Next becomes "Find Jobs" on step 4
- Step indicators at bottom: 4 dots, active = filled blue
- Banner image uses clip-path for curved crop effect on the image
- Floating tags are absolutely positioned decorative elements — use static/demo values
- The tag content cycles (fade-in animation) but for clone use static values
