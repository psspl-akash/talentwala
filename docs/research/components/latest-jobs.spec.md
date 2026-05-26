# Latest Jobs Section Specification

## Overview
- **Target file:** `src/components/LatestJobs.tsx`
- **Screenshot:** `docs/design-references/middle-sections.png`
- **Interaction model:** click-driven tab switching for department filter

## DOM Structure
```
section.latest-jobs-section (padding 40px 0)
  div.container
    div (flex row, space-between, align-center)
      h2 "Latest Jobs"
      div.tab-wrapper — "Popular Departments" label + scrollable tab row
    div.departments-tabs (horizontal scroll, slick carousel)
      button "All" (active)
      button "Production"
      button "Design"
      button "Maintenance"
      button "Store / Inventory"
      button "Research & Development"
      button "Sales"
      button "Executive Management"
      button "Warehouse"
      button "Finance & Accounts"
      button "Marketing"
      button "Purchase"
      button "Engineering"
      button "Quality"
      button "Automation"
      button "Logistics & Fleet"
      button "Supply Chain"
      button "Human Resources"
      button "EHS"
      button "Tool Room"
      button "Calibration"
      button "EDP / IT"
      button "Admin"
    div.jobs-grid (grid of job cards)
      — job card × N
```

## Job Card Structure
```
div.job-card
  div.job-card-header (flex row, space-between)
    div (company info)
      img (company logo, 40×40, rounded)
      div
        p.job-title (font-size 16px, 600, #111111)
        p.company-name (14px, #666666)
    div (optional: sponsored tag)
      span.sponsored-tag "Sponsored" (gradient bg, white text, small)
  div.job-card-body
    div.job-tags (flex wrap, gap 8px)
      span.tag (location, experience, salary, department)
  div.job-card-footer (flex row, space-between)
    span.posted-date (12px, #999999)
    span.vacancies "X Vacancies"
```

## Sponsored Tag Styles
- background: linear-gradient(90deg, #263291 0.01%, #eb212d 100.01%)
- color: #ffffff
- font-size: 10px
- padding: 2px 8px
- border-radius: 10px

## Job Tags (pill badges)
- font-size: 12px
- padding: 4px 10px
- border-radius: 50px
- border: 1px solid #dddddd
- color: #666666
- background: #f5f5f5

## Department Tab Styles
- Active: background #263291, color #ffffff, border-radius 20px
- Inactive: background transparent, color #666666, border 1px solid #dddddd
- Font-size: 13px
- Padding: 6px 16px
- White-space: nowrap (no wrap)

## Mock Job Cards Data (6 sample jobs for "All" tab)
```
1. Title: "Production Manager"
   Company: "Acro Tech Centre Pvt Ltd"
   Logo: /images/companies/acro-tech.png
   Location: "Ahmedabad"
   Experience: "5-10 Years"
   Salary: "₹4-6 LPA"
   Department: "Production"
   Posted: "2 days ago"
   Vacancies: 2
   Sponsored: true

2. Title: "QA Engineer"
   Company: "Kanhai Foods Limited"
   Logo: /images/companies/kanhai-foods.jpg
   Location: "Surat"
   Experience: "2-5 Years"
   Salary: "₹3-5 LPA"
   Department: "Quality"
   Posted: "1 day ago"
   Vacancies: 3

3. Title: "Maintenance Technician"
   Company: "Globe Star Engineers India Pvt Ltd"
   Logo: /images/companies/globe-star-engineers.jpg
   Location: "Mumbai"
   Experience: "3-7 Years"
   Salary: "₹2-4 LPA"
   Department: "Maintenance"
   Posted: "3 days ago"
   Vacancies: 5

4. Title: "Sales Executive"
   Company: "Multiplast Polymer Private Limited"
   Logo: /images/companies/multiplast-polymer.jpg
   Location: "Delhi"
   Experience: "1-3 Years"
   Salary: "₹2.5-4 LPA"
   Department: "Sales"
   Posted: "Today"
   Vacancies: 4

5. Title: "Purchase Officer"
   Company: "Heavy Metal & Tubes (India) Pvt. Ltd."
   Logo: /images/companies/heavy-metal-tubes.jpg
   Location: "Pune"
   Experience: "2-4 Years"
   Salary: "₹3-5 LPA"
   Department: "Purchase"
   Posted: "5 days ago"
   Vacancies: 1

6. Title: "HR Manager"
   Company: "Siskon Ventures Pvt. Ltd."
   Logo: /images/companies/siskon-ventures.jpg
   Location: "Rajkot"
   Experience: "4-8 Years"
   Salary: "₹4-7 LPA"
   Department: "Human Resources"
   Posted: "1 week ago"
   Vacancies: 2
   Sponsored: true
```

## Key Styles

### section
- padding: 40px 0
- background: transparent

### h2 "Latest Jobs"
- font-size: 36px
- font-weight: 400
- color: #111111

### Job card
- background: #ffffff
- border: 1px solid #dddddd
- border-radius: 12px
- padding: 20px
- box-shadow: rgba(38,50,145,0.1) 0px 4px 20px 0px

### Jobs grid
- display: grid
- grid-template-columns: repeat(3, 1fr) on desktop
- gap: 16px

## Responsive Behavior
- **Desktop:** 3-col job grid, scrollable tab row
- **Tablet:** 2-col grid
- **Mobile:** 1-col grid, tabs scroll horizontally

## Implementation Notes
- Department tabs: overflow-x: auto, scrollbar hidden
- Active tab state: useState for selectedDept
- Show same 6 job cards regardless of tab (mock data)
- Department tabs in a horizontal scroll container
