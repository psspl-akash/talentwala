# Job Details Page Specification
- **Route:** `src/app/job-details/page.tsx` (uses `useSearchParams` to read `jid`)
- **Title:** Check out our top jobs on Talentwale
- **Screenshot:** `docs/design-references/page-job-details.png`

## Layout
```
Navbar (shared, with Search bar visible)
section (padding 40px 0)
  div.container
    div (2-col grid: 70% left, 30% right, gap 24px)
      LEFT: job card + job description
      RIGHT: sidebar (benefits + more jobs)
Footer (shared)
```

## Left Column

### Job Card (top)
Matches the LatestJobs card design exactly:
```
div.post-job-card (border 2px solid #dddddd, border-radius 10px)
  div.card-header (bg: rgb(244,229,255) — lavender)
    bookmark icon + "Posted 6 Days Ago"
    Full-time + Onsite badges (bg #263291)
    Company logo circle (bottom-left of header)
  div.card-body (pt-8)
    h1 "Engineer - Electrical Maintenance" — 20px, 600, #111111
    p "Agile Machineries Pvt Ltd" — 14px, #666
    Applicants: 5  |  Vacancies: 3
    Details row: 0-2 Years | ₹16,000–20,000 Per Month | Ahmedabad, Gujarat
    button "Quick Apply" — bg #eb212d, white, border-radius 5px
    share icon
```

### Job Description Section
```
div (mt-6, border 1px solid #dddddd, border-radius 10px, padding 24px)
  h2 "Job Description" — 20px, 600
  table (2-col: label | value)
    Job Title/Designation: Engineer - Electrical Maintenance
    Job Responsibilities: Candidate should be well versed with Electrical & Related Electronics Work...
    Work Shift: N/A
    Health, Safety and Physical Demand Requirements: N/A
    Risks Associated With Job Function: N/A
    Sub-Industries: N/A
    Required Skills: Electrical, Maintenance, PLC, SCADA
    Minimum Education: Diploma / B.Tech
    Gender Preference: Any
```

### Benefits & Perks
```
div (mt-4, border 1px solid #dddddd, border-radius 10px, padding 24px)
  h3 "Benefits & Perks" — 18px, 600
  p "Benefits provided by the employer."
  div (flex wrap, gap 16px)
    Soft Skill Training — icon card
    First AID — icon card
```

## Right Sidebar

### More Jobs
```
div (border 1px solid #dddddd, border-radius 10px, padding 20px)
  h3 "More Jobs in Maintenance Department from Ahmedabad" — 16px, 600
  Job cards (vertical list, 2-3 items):
    Each: company logo + job title + company + location + posted date
    "Engineer - Mechanical Maintenance" | Steefo Steels LLP | Ahmedabad | 3 Weeks Ago
    "Manager - Mechanical Maintenance" | Synerge Paper Industries | Ahmedabad | 2 Weeks Ago
```

## Static Mock Data
Since `jid` is a URL param, use static mock data for the job shown above. No need to fetch dynamically.

## Key Styles
- Card header: lavender bg (same as LatestJobs)
- Quick Apply btn: bg #eb212d, white, border-radius 5px, padding 8px 20px
- Description table: label col 35%, gray text; value col 65%
- Sidebar cards: small job preview, company logo 40×40, border-bottom between items
- Two-column layout: `grid-template-columns: 1fr 340px` on desktop

## Notes
- `"use client"` for `useSearchParams`
- Wrap in `<Suspense>` since `useSearchParams` requires it in Next.js App Router
- Use the same company logos already in `public/images/companies/`
