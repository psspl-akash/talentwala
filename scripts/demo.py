#!/usr/bin/env python3
"""
=============================================================
  Talentwale.com — Full-Platform Demo Script
  Smooth scrolling  ·  Full-screen browser  ·  Every page
=============================================================

Pre-requisites:
    pip install playwright requests
    playwright install chromium

Servers must be running:
    Frontend : npm run dev            (http://localhost:3000)
    Backend  : uvicorn main:app --reload   (cd backend first)

Run:
    python scripts/demo.py                    # default (700 ms)
    python scripts/demo.py --slow 1200        # slower
    python scripts/demo.py --pause            # ENTER between sections
    python scripts/demo.py --headless         # no window, saves video
    python scripts/demo.py --section 8        # start from section 8
"""

import argparse, sys, time
import requests
from playwright.sync_api import sync_playwright, Page

# ── Config ────────────────────────────────────────────────────────────────────
BASE = "http://localhost:3000"
API  = "http://localhost:8000"
EMP_EMAIL = "employer@demo.com"
EMP_PASS  = "Demo@1234"
CAND_PHONE = "9800000001"   # Amit Sharma — full profile in seed data

# ── Console colours ───────────────────────────────────────────────────────────
H = "\033[1;36m"; G = "\033[0;32m"; Y = "\033[0;33m"; R = "\033[0;31m"; E = "\033[0m"

def cprint(col, txt): print(f"{col}{txt}{E}")
def section(title, wait=False):
    cprint(H, f"\n{'═'*62}\n  {title}\n{'═'*62}")
    if wait: input("  ↵  Press ENTER to continue…")
def step(msg):  cprint(G, f"  ▶  {msg}")
def info(msg):  cprint(Y, f"     ℹ  {msg}")
def sleep(s=1.5): time.sleep(s)

# ── Smooth helpers ────────────────────────────────────────────────────────────

def smooth_scroll(page: Page, target_y: int, duration: float = 1.2):
    """Eased scroll — looks natural on screen."""
    page.evaluate(f"""(target) => new Promise(res => {{
        const start = window.scrollY;
        const delta = target - start;
        const dur   = {int(duration * 1000)};
        let t0 = null;
        const ease = t => t < .5 ? 2*t*t : -1 + (4-2*t)*t;
        const tick = ts => {{
            if (!t0) t0 = ts;
            const p = Math.min((ts - t0) / dur, 1);
            window.scrollTo(0, start + delta * ease(p));
            p < 1 ? requestAnimationFrame(tick) : res();
        }};
        requestAnimationFrame(tick);
    }})""", target_y)
    sleep(duration + 0.15)

def scroll_page(page: Page, pauses: int = 4):
    """Scroll the whole page top-to-bottom in `pauses` smooth steps."""
    height = page.evaluate("() => document.body.scrollHeight")
    chunk  = height // pauses
    for i in range(1, pauses + 1):
        smooth_scroll(page, min(chunk * i, height), duration=0.9)
    sleep(0.5)

def scroll_top(page: Page):
    smooth_scroll(page, 0, duration=0.6)
    sleep(0.3)

def nav(page: Page, url: str):
    page.goto(url)
    page.wait_for_load_state("networkidle", timeout=20000)
    sleep(1)

def get_captcha():
    r = requests.get(f"{API}/api/captcha", timeout=6)
    r.raise_for_status()
    d = r.json()
    return d["token"], d["value"]

def click(page: Page, selector: str, timeout=6000):
    try:
        page.locator(selector).first.click(timeout=timeout)
        sleep(0.5)
    except: pass

def fill(page: Page, selector: str, value: str):
    try:
        page.locator(selector).first.fill(value)
        sleep(0.3)
    except: pass

# ═════════════════════════════════════════════════════════════════════════════
#  SECTIONS
# ═════════════════════════════════════════════════════════════════════════════

def s01_home(page, wait):
    section("01 / HOME PAGE  —  Public landing", wait)

    step("Navigate to homepage")
    nav(page, BASE); sleep(2)

    step("Hero section — AI-Powered Job Platform headline")
    sleep(2)

    step("Industry wizard → select 'Engineering'")
    page.locator("button").filter(has_text="Engineering").first.click()
    sleep(0.8)

    step("Wizard step: click 'Next' twice")
    for _ in range(2):
        nxt = page.locator("button").filter(has_text="Next")
        if nxt.count(): nxt.first.click(); sleep(0.7)

    step("Wizard step: select city 'Ahmedabad'")
    city = page.locator("button").filter(has_text="Ahmedabad")
    if city.count(): city.first.click(); sleep(0.7)

    step("Wizard step: select department 'Production'")
    dept = page.locator("button").filter(has_text="Production")
    if dept.count(): dept.first.click(); sleep(0.7)

    step("'Find Jobs' button → navigates to jobs listing")
    find = page.locator("button").filter(has_text="Find Jobs")
    if find.count():
        find.first.click()
        page.wait_for_load_state("networkidle")
        sleep(1.5); page.go_back()
        page.wait_for_load_state("networkidle"); sleep(1)

    step("JobSeekerSearch bar — type a keyword and search")
    kw = page.locator("input[placeholder*='Skills']")
    if kw.count():
        kw.first.fill("Maintenance Engineer")
        sleep(0.6); kw.first.press("Enter")
        page.wait_for_load_state("networkidle"); sleep(1.5)
        page.go_back(); page.wait_for_load_state("networkidle"); sleep(1)

    step("Smooth-scroll through the full homepage")
    scroll_page(page, pauses=6)

    step("Industry carousel — click an industry card")
    ind_link = page.locator("a[href*='jobs-listing']").first
    if ind_link.count():
        ind_link.click(); page.wait_for_load_state("networkidle"); sleep(1.5)
        page.go_back(); page.wait_for_load_state("networkidle"); sleep(0.8)

    step("Latest Jobs carousel — next / previous arrows")
    for label in ["Next", "Previous"]:
        btn = page.locator(f"button[aria-label='{label}']")
        if btn.count(): btn.first.click(); sleep(0.8)

    scroll_top(page)


def s02_jobs_listing(page, wait):
    section("02 / JOBS LISTING  —  Browse, filter, paginate", wait)

    step("Open /jobs-listing")
    nav(page, f"{BASE}/jobs-listing"); sleep(2)

    step("Total jobs / vacancies counter visible at the top")
    sleep(1.5)

    step("Apply Industry filter: Engineering")
    cb = page.locator("label").filter(has_text="Engineering").first
    if cb.count(): cb.click(); sleep(1.5)

    step("Type keyword: 'Engineer'")
    search = page.locator("input[placeholder*='Skills, title']")
    if search.count():
        search.first.fill("Engineer"); sleep(1.5)

    step("Toggle sort: Oldest First")
    srt = page.locator("button").filter(has_text="Newest First")
    if srt.count(): srt.first.click(); sleep(1.5)

    step("Scroll through results")
    scroll_page(page, pauses=4)

    step("Click page 2 (if available)")
    pg2 = page.locator("button").filter(has_text="2")
    if pg2.count(): pg2.first.click(); sleep(1.5)

    step("Clear industry filter")
    x_btns = page.locator("button").filter(has_text="")
    if x_btns.count() > 3: x_btns.nth(2).click(); sleep(1)

    step("Quick Apply → phone modal for unauthenticated user")
    apply = page.locator("button").filter(has_text="Quick Apply")
    if apply.count():
        apply.first.click(); sleep(1.5)
        # Close modal
        close = page.locator("button:has(.lucide-x)").or_(
            page.locator("button[aria-label*='lose']"))
        if close.count(): close.first.click()
        else: page.keyboard.press("Escape")
        sleep(0.8)


def s03_how_it_works(page, wait):
    section("03 / HOW IT WORKS  —  Candidate & Employer guides", wait)

    for path, label in [
        ("/candidate-how-its-work", "Candidate How It Works"),
        ("/employer-how-its-work",  "Employer How It Works"),
    ]:
        step(f"Opening {label}")
        nav(page, f"{BASE}{path}"); sleep(1.5)
        scroll_page(page, pauses=4)
        scroll_top(page); sleep(0.5)


def s04_candidate_register(page, wait):
    section("04 / CANDIDATE REGISTRATION  —  8-step wizard", wait)

    step("Open registration with demo phone 9900000099")
    nav(page, f"{BASE}/candidate-registration?phone=9900000099"); sleep(2)

    step("Step 1: Enter Full Name (min 5 chars validated)")
    fill(page, "input[placeholder*='full name']", "Demo Test User"); sleep(0.5)

    step("Step 1: Enter Email")
    fill(page, "input[type='email']", "demo.test@example.com"); sleep(0.5)

    step("Step 1: Select Gender — Male")
    page.locator("button").filter(has_text="Male").first.click(); sleep(0.7)

    info("Showing validation — name must be ≥5 characters")
    fill(page, "input[placeholder*='full name']", "Di")  # trigger error
    sleep(0.8)
    fill(page, "input[placeholder*='full name']", "Demo Test User")  # fix it
    sleep(0.5)

    step("Left panel — department icons grid + stats")
    sleep(2)

    step("Step progress bar at the top")
    sleep(1.5)

    info("(Not submitting — demonstrates form validation)")
    sleep(1)


def s05_candidate_login_dashboard(page, wait):
    section("05 / CANDIDATE DASHBOARD  —  Personalized feed", wait)

    step("Quick-login as seed candidate Amit Sharma (phone 9800000001)")
    try:
        r = requests.post(f"{API}/api/candidate/quick-login",
                          json={"phone": CAND_PHONE}, timeout=6)
        if r.status_code != 200:
            raise Exception("quick-login failed")
        tok  = r.json()["access_token"]
        name = r.json()["name"]
        page.evaluate(f"""() => {{
            localStorage.setItem('tw_token',    '{tok}');
            localStorage.setItem('tw_user_type','candidate');
            localStorage.setItem('tw_user_name','{name}');
        }}""")
        step(f"Logged in as: {name}")
    except Exception as e:
        info(f"Quick-login skipped ({e}) — showing page structure only")

    nav(page, f"{BASE}/candidate/dashboard"); sleep(2)

    step("Sidebar — avatar with completion ring, nav items")
    sleep(1.5)

    step("Top bar — logo, search bar, Dashboard | Messages | Profile links")
    sleep(1.5)

    step("Stats row — Suggested Jobs / Applied / Saved / Upcoming Interviews")
    sleep(2)

    step("Jobs for you — Suggested Jobs tab (carousel of 3)")
    sleep(2)

    step("Applied Jobs tab")
    t = page.locator("button").filter(has_text="Applied Jobs")
    if t.count(): t.first.click(); sleep(1.5)

    step("Saved Jobs tab")
    t = page.locator("button").filter(has_text="Saved Jobs")
    if t.count(): t.first.click(); sleep(1.5)

    step("Scroll to Top Companies section")
    smooth_scroll(page, 1800, duration=1.0); sleep(2)

    step("Click a company to browse their jobs")
    co = page.locator("a[href*='jobs-listing']")
    if co.count(): co.first.click()
    page.wait_for_load_state("networkidle"); sleep(1.5)
    page.go_back(); page.wait_for_load_state("networkidle"); sleep(0.8)

    scroll_top(page)


def s06_candidate_profile(page, wait):
    section("06 / CANDIDATE PROFILE  —  11 editable sections", wait)

    nav(page, f"{BASE}/candidate/profile"); sleep(2)

    step("Left panel — profile score ring, pending actions breakdown")
    sleep(2)

    step("Right panel — sticky tab navigation (11 tabs)")
    sleep(1.5)

    TABS = ["Profile Summary", "Work Experience", "Education",
            "Certificates & Patents", "Skills", "References",
            "Achievements", "Preferences", "Travel Information", "Social Links"]
    for tab_name in TABS:
        t = page.locator("button").filter(has_text=tab_name)
        if t.count():
            t.first.click(); sleep(0.7)
            section_anchor = page.locator(f"#{tab_name.lower().replace(' ', '-')}, [id*='{tab_name.split()[0].lower()}']")
            if section_anchor.count():
                section_anchor.first.scroll_into_view_if_needed(); sleep(0.5)

    step("Full smooth scroll from top to bottom")
    scroll_top(page); sleep(0.5)
    scroll_page(page, pauses=8)

    step("Resume upload area (accepts PDF/DOC/DOCX)")
    t = page.locator("button").filter(has_text="Resume")
    if t.count(): t.first.click(); sleep(1)

    step("Skills section — add skill + recommended pills")
    t = page.locator("button").filter(has_text="Skills")
    if t.count(): t.first.click(); sleep(0.5)
    skill_input = page.locator("input[placeholder*='skill'], input[placeholder*='Skill']")
    if skill_input.count():
        skill_input.first.fill("Lean Manufacturing"); skill_input.first.press("Enter"); sleep(0.8)

    scroll_top(page)


def s07_candidate_account_settings(page, wait):
    section("07 / CANDIDATE ACCOUNT SETTINGS  —  Delete Account", wait)

    nav(page, f"{BASE}/candidate/account-settings"); sleep(2)

    step("Delete Account section — warning text")
    sleep(2)

    step("Click 'Delete Account' — shows 2-step confirmation panel")
    del_btn = page.locator("button").filter(has_text="Delete Account")
    if del_btn.count():
        del_btn.first.click(); sleep(1.5)
        info("Confirmation panel: 'This action is permanent and cannot be undone.'")
        sleep(2)
        # Cancel instead of confirming
        cancel = page.locator("button").filter(has_text="Cancel")
        if cancel.count(): cancel.first.click(); sleep(0.8)


def s08_employer_signup(page, wait):
    section("08 / EMPLOYER SIGNUP  —  2-step registration", wait)

    nav(page, f"{BASE}/employer-signup"); sleep(2)

    step("Step 1 — Account details form")
    fill(page, "input[placeholder*='full name'], input[name='full_name']", "Test Employer")
    fill(page, "input[type='email']", "test.employer@example.com")
    fill(page, "input[placeholder*='phone'], input[type='tel']", "9800099999")
    sleep(1.5)

    step("Role field — HR Manager")
    role = page.locator("input[placeholder*='role'], select[name='role']")
    if role.count(): role.first.fill("HR Manager"); sleep(0.5)

    step("Password fields (min 6 chars)")
    pw_inputs = page.locator("input[type='password']")
    if pw_inputs.count() >= 2:
        pw_inputs.nth(0).fill("Test@1234")
        pw_inputs.nth(1).fill("Test@1234")
    sleep(1)

    step("Captcha displayed — auto-fetch and fill")
    try:
        tok_c, val_c = get_captcha()
        cap = page.locator("input[placeholder*='captcha'], input[placeholder*='answer'], input[placeholder*='Enter code']")
        if cap.count(): cap.first.fill(val_c); sleep(0.7)
    except: pass

    info("(Not submitting — shows the form is fully functional)")
    scroll_page(page, pauses=2)


def s09_employer_login(page, wait):
    section("09 / EMPLOYER LOGIN  —  Demo credentials", wait)

    step("Getting fresh captcha from backend API")
    tok_c, val_c = get_captcha()
    info(f"Captcha answer: {val_c}")

    nav(page, f"{BASE}/login"); sleep(1.5)

    step("Click 'Employer' tab")
    emp_tab = page.locator("button").filter(has_text="Employer")
    if emp_tab.count(): emp_tab.first.click(); sleep(0.8)

    step("Fill email and password")
    fill(page, "input[type='email']", EMP_EMAIL)
    pw = page.locator("input[type='password']")
    if pw.count(): pw.first.fill(EMP_PASS); sleep(0.3)

    step("Fill captcha")
    cap = page.locator("input[placeholder*='captcha'], input[placeholder*='Enter'], input[placeholder*='answer']")
    if cap.count(): cap.first.fill(val_c); sleep(0.4)

    step("Submit login form")
    page.locator("button[type='submit']").click()
    page.wait_for_load_state("networkidle"); sleep(2)


def s10_employer_dashboard(page, wait):
    section("10 / EMPLOYER DASHBOARD  —  Real-time stats", wait)

    nav(page, f"{BASE}/employer/dashboard"); sleep(2)

    step("Stats: Jobs Posted / Applicants / Jobs Closed / Upcoming Interviews")
    sleep(2)

    step("Credit balance widget in sidebar")
    sleep(1.5)

    step("Notification bell — badge count")
    sleep(1)

    step("Upcoming Scheduled Interviews panel")
    smooth_scroll(page, 500); sleep(2)

    step("Sidebar navigation items")
    sleep(1)

    scroll_top(page)


def s11_post_job(page, wait):
    section("11 / POST A JOB  —  Credit deduction (300 cr)", wait)

    nav(page, f"{BASE}/employer/post-job"); sleep(2)

    step("Job Title field")
    fill(page, "input[placeholder*='title']", "Senior Automation Engineer")

    step("Category dropdown")
    cat = page.locator("select").first
    if cat.count(): cat.select_option(index=2); sleep(0.5)

    step("Location field")
    fill(page, "input[placeholder*='ocation']", "Ahmedabad, Gujarat")

    step("Job Type dropdown")
    jt = page.locator("select")
    for s in jt.all():
        try: s.select_option(label="Full-time"); break
        except: pass
    sleep(0.5)

    step("Scroll through the full form")
    scroll_page(page, pauses=5)

    step("Credit info banner: '300 credits will be deducted to post this job'")
    smooth_scroll(page, 9999); sleep(2.5)
    info("Green banner = sufficient credits | Orange banner = need to top up")
    sleep(2)

    scroll_top(page)


def s12_all_jobs(page, wait):
    section("12 / ALL JOBS  —  Employer job management", wait)

    nav(page, f"{BASE}/employer/all-jobs"); sleep(2)

    step("Filter tabs: All / Active / Draft / Closed / Paused / Archived with counts")
    sleep(1.5)

    step("Showing 'Showing 1–10 of N jobs' counter")
    sleep(1)

    step("Click status filter 'Active'")
    active = page.locator("button").filter(has_text="Active")
    if active.count(): active.first.click(); sleep(1.5)

    step("Click 'All' to reset filter")
    all_tab = page.locator("button").filter(has_text="All")
    if all_tab.count(): all_tab.first.click(); sleep(1)

    step("Open action menu on first job row")
    dots = page.locator("button:has(.lucide-more-vertical)")
    if dots.count():
        dots.first.click(); sleep(1.5)
        info("Action menu: View Details | Edit (150 cr badge) | Delete (2-step confirm — 200 cr)")
        sleep(2)
        dots.first.click(); sleep(0.5)

    step("Pagination: prev/next + page number buttons")
    next_pg = page.locator("button:has(.lucide-chevron-right)")
    if next_pg.count(): next_pg.first.click(); sleep(1.5)
    prev_pg = page.locator("button:has(.lucide-chevron-left)")
    if prev_pg.count(): prev_pg.first.click(); sleep(1)


def s13_job_details(page, wait):
    section("13 / JOB DETAILS  —  Full job view", wait)

    step("Opening first active job from all-jobs")
    nav(page, f"{BASE}/employer/all-jobs"); sleep(1)
    view = page.locator("button").filter(has_text="View Details")
    if view.count(): view.first.click(); page.wait_for_load_state("networkidle"); sleep(2)
    else:
        info("No jobs available — showing /employer/all-jobs instead")
        return

    step("Job overview: title, status badge, location, experience, salary")
    sleep(2)

    step("Full description")
    smooth_scroll(page, 500); sleep(1.5)

    step("Skills tags")
    smooth_scroll(page, 900); sleep(1.5)

    step("Edit Job button in header")
    smooth_scroll(page, 0, duration=0.6); sleep(0.5)


def s14_edit_job(page, wait):
    section("14 / EDIT JOB  —  Credit deduction (150 cr)", wait)

    step("Navigate to edit-job for first job")
    nav(page, f"{BASE}/employer/all-jobs"); sleep(1)
    edit = page.locator("a[href*='/employer/edit-job']")
    if not edit.count():
        # Try via action menu
        dots = page.locator("button:has(.lucide-more-vertical)")
        if dots.count():
            dots.first.click(); sleep(0.7)
            e2 = page.locator("button").filter(has_text="Edit Job")
            if e2.count(): e2.first.click()
    else:
        edit.first.click()
    page.wait_for_load_state("networkidle"); sleep(2)

    step("Pre-filled form with existing job data")
    sleep(2)

    step("Scroll to credit info banner: '150 credits will be deducted to save changes'")
    smooth_scroll(page, 9999); sleep(2.5)
    info("Shows current balance + warns if insufficient")
    sleep(2)


def s15_applicants_applied(page, wait):
    section("15 / APPLICANTS  —  Applied candidates tab", wait)

    nav(page, f"{BASE}/employer/applicants"); sleep(2)

    step("Tab badges: 'Applied Candidates (N)' and 'Resume Database (N)'")
    sleep(1.5)

    step("Search bar — type to filter applicants")
    srch = page.locator("input[placeholder*='Search by candidate']")
    if srch.count(): srch.first.fill("Engineer"); sleep(1.5); srch.first.fill("")

    step("Candidate rows: avatar / name / designation / job applied for / date")
    sleep(2)

    step("Status badges: Applied (gray) / Shortlisted (green) / Rejected (red) / Paused (amber)")
    sleep(2)

    step("Action buttons: Shortlist / Reject / Pause / Schedule Interview")
    smooth_scroll(page, 400); sleep(2)

    step("Click 'View Profile' — opens slide-in profile drawer")
    vp = page.locator("button").filter(has_text="View Profile")
    if vp.count():
        vp.first.click(); sleep(2)
        step("Profile drawer: contact info / skills / education / resume link")
        sleep(2)
        esc = page.locator("button:has(.lucide-x)")
        if esc.count(): esc.first.click(); sleep(0.8)

    step("'Search in Resume Database →' cross-tab link")
    srch2 = page.locator("input[placeholder*='Search by candidate']")
    if srch2.count():
        srch2.first.fill("Mechanical"); sleep(0.8)
        cross = page.locator("button").filter(has_text="Search").filter(has_text="Resume Database")
        if cross.count(): cross.first.click(); sleep(1.5)
        else: srch2.first.fill("")

    scroll_top(page)


def s16_resume_database(page, wait):
    section("16 / RESUME DATABASE  —  Infinite scroll + filters", wait)

    step("Switching to Resume Database tab")
    rd_tab = page.locator("button").filter(has_text="Resume Database")
    if rd_tab.count(): rd_tab.first.click(); sleep(2)

    step("Credits info banner: '100 credits = lifetime access per candidate'")
    sleep(2)

    step("Keyword search: 'Production'")
    srch = page.locator("input[placeholder*='Search by name']")
    if srch.count(): srch.first.fill("Production"); sleep(1.5); srch.first.fill("")

    step("Experience filter dropdown: select '2-4 Years'")
    exp_sel = page.locator("select").first
    if exp_sel.count(): exp_sel.select_option(label="2-4 Years"); sleep(1.5)

    step("'Unlocked profiles only' checkbox")
    ul_cb = page.locator("input[type='checkbox']")
    if ul_cb.count(): ul_cb.first.check(); sleep(1.5); ul_cb.first.uncheck(); sleep(0.5)

    step("Reset experience filter")
    if exp_sel.count(): exp_sel.select_option(label="All Experience"); sleep(1)

    step("9 candidate cards per page — smooth scroll down to trigger infinite scroll")
    smooth_scroll(page, 600); sleep(1)
    smooth_scroll(page, 1200); sleep(1)
    smooth_scroll(page, 2000); sleep(1)
    smooth_scroll(page, 2800); sleep(1)
    smooth_scroll(page, 3600); sleep(2)
    info("Sentinel div detected → next 9 candidates loaded automatically")
    sleep(2)

    step("'All N candidates loaded' message when no more pages")
    smooth_scroll(page, 9999); sleep(2)

    step("Locked card — click 'Unlock for 100 credits'")
    unlock_btn = page.locator("button").filter(has_text="Unlock for 100 credits")
    if unlock_btn.count():
        unlock_btn.first.click(); sleep(1.5)
        info("Unlock modal: candidate name, credit warning, current balance")
        sleep(2)
        cancel = page.locator("button").filter(has_text="Cancel")
        if cancel.count(): cancel.first.click(); sleep(0.8)

    scroll_top(page)


def s17_schedule_interview(page, wait):
    section("17 / SCHEDULE INTERVIEW  —  100 credit deduction", wait)

    step("Back on Applied Candidates tab")
    nav(page, f"{BASE}/employer/applicants"); sleep(2)

    step("Click 'Schedule Interview' button on an applicant")
    sched = page.locator("button").filter(has_text="Schedule Interview")
    if sched.count():
        sched.first.click(); sleep(1.5)

        step("Interview modal: date, time, type (In-Person/Video/Phone), notes")
        # Fill the form
        date_inp = page.locator("input[type='date']")
        if date_inp.count(): date_inp.first.fill("2026-07-15"); sleep(0.5)
        time_inp = page.locator("input[type='time']")
        if time_inp.count(): time_inp.first.fill("10:30"); sleep(0.5)

        itype = page.locator("select")
        for sel in itype.all():
            try: sel.select_option(label="Video Call"); break
            except: pass
        sleep(0.5)

        notes = page.locator("textarea")
        if notes.count():
            notes.first.fill("Please join 5 minutes early. Zoom link will be shared."); sleep(0.5)

        step("Credit deduction notice: 100 credits will be deducted")
        sleep(2)

        info("(Not submitting — demonstrates the scheduling UI)")
        close = page.locator("button:has(.lucide-x)").or_(page.locator("button").filter(has_text="Cancel"))
        if close.count(): close.first.click(); sleep(0.8)
    else:
        info("No applicants available — showing applicants list")


def s18_notifications(page, wait):
    section("18 / NOTIFICATIONS  —  Real-time bell alerts", wait)

    nav(page, f"{BASE}/employer/dashboard"); sleep(2)

    step("Bell icon with red unread-count badge (auto-refreshes every 30 s)")
    sleep(1.5)

    step("Click bell to open notification dropdown")
    bell = page.locator("button[aria-label='Notifications']")
    if bell.count(): bell.click(); sleep(2)

    step("New Application notifications — blue Briefcase icon")
    sleep(1.5)

    step("Interview Scheduled notifications — green Calendar icon")
    smooth_scroll(page, 200); sleep(1.5)

    step("Unread: bold title + blue dot  |  Read: normal style")
    sleep(1.5)

    step("Click 'Mark all read' — badge clears, all turn grey")
    mark = page.locator("button").filter(has_text="Mark all read")
    if mark.count(): mark.click(); sleep(2)

    step("Closing notification panel (click outside)")
    page.keyboard.press("Escape"); sleep(0.5)


def s19_pricing(page, wait):
    section("19 / PRICING PLANS  —  Razorpay integration", wait)

    nav(page, f"{BASE}/pricing"); sleep(2)

    step("Free plan card — 1 free job post, no edit/delete")
    sleep(1.5)

    step("Starter: 5,000 cr / ₹5,000")
    sleep(0.8)

    step("Basic: 12,000 cr / ₹10,000")
    smooth_scroll(page, 300); sleep(0.8)

    step("Growth: 30,000 cr / ₹25,000")
    sleep(0.8)

    step("Professional: 75,000 cr / ₹50,000")
    smooth_scroll(page, 600); sleep(1.5)

    step("Credit usage guide section")
    smooth_scroll(page, 1000); sleep(2)
    info("300 cr/post · 150 cr/edit · 200 cr/delete · 100 cr/interview · 100 cr/unlock")
    sleep(2)

    step("'Buy Credits' button opens Razorpay checkout (needs API keys in .env)")
    buy = page.locator("button").filter(has_text="Buy Credits")
    if buy.count(): buy.first.scroll_into_view_if_needed(); sleep(1.5)

    scroll_top(page)


def s20_my_company(page, wait):
    section("20 / MY COMPANY  —  Employer brand profile", wait)

    nav(page, f"{BASE}/employer/my-company"); sleep(2)

    step("Banner image upload area — click to upload, shows preview")
    smooth_scroll(page, 0); sleep(1.5)

    step("Company logo upload with hover overlay")
    sleep(1.5)

    step("Basic Info: company name, website, industry, size, year founded")
    smooth_scroll(page, 400); sleep(2)

    step("Sub-Industries tag input with dropdown suggestions")
    smooth_scroll(page, 700); sleep(2)

    step("Legal Info: GST number / PAN number")
    smooth_scroll(page, 1100); sleep(1.5)

    step("Address: Head Office + Factory address")
    smooth_scroll(page, 1500); sleep(1.5)

    step("About Company: rich-text editor with B/I/List toolbar")
    smooth_scroll(page, 1900); sleep(2)

    step("Document uploads: GST Certificate + PAN Document")
    smooth_scroll(page, 2300); sleep(2)

    step("Save Company Profile button")
    smooth_scroll(page, 9999); sleep(2)

    scroll_top(page)


def s21_manage_users(page, wait):
    section("21 / MANAGE USERS  —  Sub-accounts & permissions", wait)

    nav(page, f"{BASE}/employer/manage-user"); sleep(2)

    step("Account Owner shown at top (cannot be deleted/edited)")
    sleep(2)

    step("Sub-user rows with 3-dot action menu (Edit / Delete)")
    smooth_scroll(page, 300); sleep(2)

    step("Open 'Add User' — /employer/create-user")
    add = page.locator("a").filter(has_text="Add User").or_(
          page.locator("button").filter(has_text="Add User"))
    if add.count():
        add.first.click(); page.wait_for_load_state("networkidle"); sleep(2)

    step("Create User form: name / role / phone / email / password")
    fill(page, "input[placeholder*='name'], input[name='name']", "John Doe")
    fill(page, "input[type='email']", "john@example.com")
    fill(page, "input[placeholder*='phone']", "9876543210")
    sleep(0.5)

    step("Permissions checkboxes — 6 granular permissions")
    smooth_scroll(page, 500); sleep(2)

    step("'Account Owner' checkbox auto-checks all 6 permissions")
    ao = page.locator("input[type='checkbox']").first
    if ao.count(): ao.check(); sleep(1); ao.uncheck(); sleep(0.5)

    info("Sub-users can log in with their own credentials")
    sleep(2)

    page.go_back(); page.wait_for_load_state("networkidle"); sleep(1)


def s22_employer_sidebar(page, wait):
    section("22 / EMPLOYER SIDEBAR  —  Navigation + Credits", wait)

    nav(page, f"{BASE}/employer/dashboard"); sleep(2)

    step("Sidebar items: Post a Job / Dashboard / All Jobs / Applicants / Manage Users / My Company / Pricing Plans")
    sleep(2)

    step("Credits balance widget — live from backend")
    smooth_scroll(page, 300); sleep(2)

    step("Active nav item highlighted with blue accent")
    for href, label in [
        ("/employer/all-jobs",    "All Jobs"),
        ("/employer/applicants",  "Applicants"),
        ("/employer/my-company",  "My Company"),
        ("/employer/dashboard",   "Dashboard"),
    ]:
        step(f"Navigate via sidebar → {label}")
        link = page.locator(f"a[href='{href}']")
        if link.count(): link.first.click(); page.wait_for_load_state("networkidle"); sleep(1.5)

    scroll_top(page)


def s23_topbar_search(page, wait):
    section("23 / TOPBAR SEARCH  —  Global applicant search", wait)

    nav(page, f"{BASE}/employer/dashboard"); sleep(2)

    step("TopBar search input: 'Search your applicants'")
    srch = page.locator("input[placeholder*='Search your applicants']")
    if srch.count():
        srch.first.click(); sleep(0.5)
        srch.first.fill("Engineer"); sleep(0.8)
        step("Press Enter → navigates to /employer/applicants?search=Engineer")
        srch.first.press("Enter")
        page.wait_for_load_state("networkidle"); sleep(2)
        info("Applied candidates filtered by 'Engineer' instantly")
        sleep(2)

    scroll_top(page)


def s24_candidate_logged_in_jobs(page, wait):
    section("24 / LOGGED-IN CANDIDATE  —  Save & Quick Apply on Jobs Listing", wait)

    step("Ensure candidate session is active")
    try:
        r = requests.post(f"{API}/api/candidate/quick-login",
                          json={"phone": CAND_PHONE}, timeout=6)
        if r.status_code == 200:
            tok  = r.json()["access_token"]
            name = r.json()["name"]
            page.evaluate(f"""() => {{
                localStorage.setItem('tw_token',    '{tok}');
                localStorage.setItem('tw_user_type','candidate');
                localStorage.setItem('tw_user_name','{name}');
            }}""")
    except: pass

    nav(page, f"{BASE}/jobs-listing"); sleep(2)

    step("Bookmark icon — click to SAVE a job (filled blue = saved)")
    bm = page.locator("button:has(.lucide-bookmark)")
    if bm.count():
        bm.first.click(); sleep(1.5)
        info("Bookmark filled = saved to 'Saved Jobs' tab in dashboard")
        sleep(1)

    step("'Quick Apply' button — logged-in candidate applies directly (no modal)")
    qa = page.locator("button").filter(has_text="Quick Apply")
    if qa.count():
        qa.first.click(); sleep(1.5)
        info("Button turns green 'Applied ✓' — recorded in Applied Jobs tab")
        sleep(2)

    scroll_top(page)


def s25_logout_all(page, wait):
    section("25 / WRAP-UP  —  Logout both user types", wait)

    step("Clear candidate session")
    page.evaluate("""() => {
        ['tw_token','tw_user_type','tw_user_name','tw_user_permissions','tw_is_sub_user']
        .forEach(k => localStorage.removeItem(k));
    }""")

    step("Return to home page")
    nav(page, BASE); sleep(2)

    step("Navbar shows Guest state: For Employers / For Candidates dropdowns")
    emp_dd = page.locator("button").filter(has_text="For Employers")
    if emp_dd.count(): emp_dd.first.click(); sleep(1.5)
    info("Rich dropdown: icon + label + description + CTA button")
    sleep(1.5)
    page.keyboard.press("Escape"); sleep(0.5)

    cand_dd = page.locator("button").filter(has_text="For Candidates")
    if cand_dd.count(): cand_dd.first.click(); sleep(1.5)
    info("Rich dropdown: Browse Jobs / How It Works / Login & Register")
    sleep(1.5)
    page.keyboard.press("Escape"); sleep(0.5)

    section("DEMO COMPLETE  ✅", wait)
    features = [
        "Home page (hero wizard, job search, industry carousel, latest jobs)",
        "Jobs listing (filters, search, sort, pagination, Quick Apply modal)",
        "How It Works (candidate & employer guides)",
        "Candidate registration (8-step wizard with validation)",
        "Candidate dashboard (personalised feed, tabs with pagination)",
        "Candidate profile (11 sections, score ring, upload/edit all fields)",
        "Candidate account settings (delete account with 2-step confirm)",
        "Employer signup (2-step account + company registration)",
        "Employer login (real captcha auto-fetched from API)",
        "Employer dashboard (real stats, upcoming interviews panel)",
        "Post a Job (full form + 300-credit deduction info)",
        "All Jobs (pagination, status filter tabs, action menu with credit costs)",
        "Job Details page (full overview, edit button)",
        "Edit Job (pre-filled form + 150-credit deduction banner)",
        "Applicants — Applied tab (status badges, shortlist/reject/pause)",
        "Applicants — Resume Database (infinite scroll, experience filter, unlock)",
        "Schedule Interview (modal form + 100-credit deduction, date/time/type)",
        "Notification bell (real-time apply + interview alerts, mark all read)",
        "Pricing Plans (4 plans, Razorpay integration, credit usage guide)",
        "My Company (banner/logo upload, full company profile, docs)",
        "Manage Users (sub-accounts, 6 granular permissions, edit/delete)",
        "Employer sidebar (navigation + live credits balance widget)",
        "TopBar global search (types → Enter → filters applicants page)",
        "Logged-in candidate: bookmark jobs, Quick Apply → Applied ✓",
        "Guest navbar: rich dropdowns with icons, descriptions, CTA buttons",
    ]
    print()
    for i, f in enumerate(features, 1):
        cprint(G, f"  {i:2}. {f}")
    print()
    cprint(H, f"\n  Total sections: {len(features)}  |  All features demonstrated!\n")


# ═════════════════════════════════════════════════════════════════════════════
#  RUNNER
# ═════════════════════════════════════════════════════════════════════════════

SECTIONS = [
    s01_home, s02_jobs_listing, s03_how_it_works,
    s04_candidate_register, s05_candidate_login_dashboard, s06_candidate_profile,
    s07_candidate_account_settings, s08_employer_signup, s09_employer_login,
    s10_employer_dashboard, s11_post_job, s12_all_jobs,
    s13_job_details, s14_edit_job,
    s15_applicants_applied, s16_resume_database, s17_schedule_interview,
    s18_notifications, s19_pricing, s20_my_company,
    s21_manage_users, s22_employer_sidebar, s23_topbar_search,
    s24_candidate_logged_in_jobs, s25_logout_all,
]


def check_servers():
    cprint(Y, "\n  Checking servers…")
    ok = True
    for url, name in [(f"{BASE}/", "Frontend (Next.js)"), (f"{API}/api/health", "Backend (FastAPI)")]:
        try:
            requests.get(url, timeout=5)
            cprint(G, f"  ✓  {name}  →  {url}")
        except Exception:
            cprint(R, f"  ✗  {name} is NOT reachable  ({url})")
            ok = False
    return ok


def main():
    parser = argparse.ArgumentParser(description="Talentwale full-platform demo")
    parser.add_argument("--headless", action="store_true")
    parser.add_argument("--slow",    type=int, default=700)
    parser.add_argument("--pause",   action="store_true")
    parser.add_argument("--section", type=int, default=0, help="Start from section N")
    args = parser.parse_args()

    cprint(H, "\n" + "═"*62)
    cprint(H, "   Talentwale.com  —  Full-Platform Interactive Demo")
    cprint(H, "   25 sections  ·  Smooth scrolling  ·  Full-screen")
    cprint(H, "═"*62)

    if not check_servers():
        cprint(R, "\n  ✗  Start both servers before running the demo.\n")
        sys.exit(1)

    start_idx = max(0, args.section - 1)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            headless=args.headless,
            slow_mo=args.slow,
            args=["--start-maximized", "--disable-infobars",
                  "--disable-notifications"],
        )
        ctx = browser.new_context(
            no_viewport=True,          # honour --start-maximized
            record_video_dir="demo_recording" if args.headless else None,
        )
        page = ctx.new_page()
        page.set_default_timeout(20000)

        for fn in SECTIONS[start_idx:]:
            fn(page, args.pause)

        ctx.close()
        browser.close()

    if args.headless:
        cprint(Y, "  📹  Video saved to ./demo_recording/\n")


if __name__ == "__main__":
    main()
