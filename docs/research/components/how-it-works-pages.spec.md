# How It Works Pages Specification

## Two pages:
- **Employer:** `src/app/employer-how-its-work/page.tsx`
  - Title: Employer How It Works | AI Powered Manufacturing Job Platform
  - Screenshot: `docs/design-references/page-employer-how.png`
- **Candidate:** `src/app/candidate-how-its-work/page.tsx`
  - Title: Candidate How It Works | AI Powered Manufacturing Jobs Platform
  - Screenshot: `docs/design-references/page-candidate-how.png`

---

## Employer How It Works

### Layout
```
Navbar
section.employer-hero (dark blue, padding 80px 0)
  h1 "FIND QUALIFIED CANDIDATES FAST" — white, 40px, center
  p "We'll match you with the right talent." — white, 16px, center
  button "Get Started ↗" — bg white, color #263291

section.steps-section (padding 60px 0)
  div.container
    h2 "How It Works" — center, 32px (optional)
    div (3-col grid, gap 24px)
      Step 1: Sign Up
      Step 2: Post Jobs
      Step 3: Search Candidates
```

### Step Cards
Each step card: white bg, border-radius 10px, padding 32px, box-shadow, text-center.
```
Step 1 — Sign Up
  icon: circle gradient (blue) with user+ icon
  h3 "Sign Up"
  p "Register an employer account, giving you access to job listings, candidate databases, job postings, and hiring tools. Gain authenticity and visibility for job seekers."

Step 2 — Post Jobs
  icon: circle gradient (purple) with briefcase icon
  h3 "Post Jobs"
  p "Create detailed job listings with easy requirements and qualifications. Highlight your company culture and benefits to attract the best candidates. Customize application requirements for better filtering."

Step 3 — Search Candidates
  icon: circle gradient (orange) with search icon
  h3 "Search Candidates"
  p "Use filters like skills, experience, location to find matching profiles. Review resumes and profiles to identify potential hires efficiently. Advanced search options streamline recruitment."
```

---

## Candidate How It Works

### Layout
```
Navbar
section.candidate-hero (dark blue, padding 80px 0, bg image of people)
  h1 "READY TO GET HIRED?" — white, 40px, center
  p "Create a profile for the best experience." — white, 16px, center
  button "Create a Free Account ↗" — bg #eb212d, color white

section.steps-section (padding 60px 0)
  div.container
    div (3-col grid, gap 24px)
      Step 1: Sign Up
      Step 2: Profile Creation
      Step 3: Job Search
```

### Step Cards (same visual style as employer)
```
Step 1 — Sign Up
  icon: circle gradient (blue) with user icon
  h3 "Sign Up"
  p "Register using your email or social media. This creates your account, giving you access to job listings, applications, and notifications. Signing up grants you access to potential employers."

Step 2 — Profile Creation
  icon: circle gradient (purple) with file-text icon
  h3 "Profile Creation"
  p "Build a comprehensive profile by adding personal details, work experience, education, and skills. A well-crafted profile increases visibility to employers, helping them find you."

Step 3 — Job Search
  icon: circle gradient (orange) with search icon
  h3 "Job Search"
  p "Explore job opportunities using smart filters. Search by location, job type, salary, and experience focus to find the most relevant jobs. Save favorite jobs and set alerts to receive new job postings."
```

---

## Shared Styles (both pages)
- Hero: bg #263291 (+ semi-transparent background photo overlay), min-height 300px
- Hero h1: white, 40px, font-weight 700, text-center, letter-spacing 1px
- Hero p: white, 16px, center, opacity 0.9
- Hero button: Employer = white bg + #263291 text; Candidate = #eb212d bg + white text
- Step card icon circle: 64px diameter, gradient bg, centered icon (Lucide), white icon color
  - Sign Up: blue gradient (`#263291` → `#4a5fe0`)
  - Post Jobs / Profile: purple gradient (`#9b59b6` → `#6c3483`)
  - Search: orange gradient (`#f39c12` → `#e67e22`)
- Step h3: 20px, 600, #111111, mt-4
- Step p: 14px, #666666, mt-2, line-height 1.6
- Steps section bg: white

## Notes
- Both pages are STATIC (no interactivity)
- Use shared Navbar + Footer
- No "use client" needed (all static content)
- Build both pages in the same file or as separate files
