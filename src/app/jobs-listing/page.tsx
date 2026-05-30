"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  ChevronDown, ChevronLeft, ChevronRight, X, Search,
  Briefcase, IndianRupee, MapPin, Bookmark, Users,
  SlidersHorizontal, Building2, CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { v } from "@/lib/validators";
import { ErrorText } from "@/components/ui/ErrorText";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const INDUSTRIES = [
  "Engineering", "Plastic", "Food Processing", "Electronics", "Metal",
  "Pharmaceutical", "Chemicals", "Electricals", "Textile", "Packaging",
  "Renewable Energy", "Construction", "Automobile", "Petroleum", "Cement",
  "Casting & Foundry", "Glass", "Leather", "Furniture", "Rubber",
  "Paper", "Mining", "Ceramics",
];

const DEPARTMENTS = [
  "Production", "Sales", "Design", "Maintenance", "Purchase", "Quality",
  "Finance & Accounts", "Marketing", "Engineering", "Automation",
  "Human Resources", "Store / Inventory", "Supply Chain", "Admin",
  "EHS", "Tool Room", "Logistics & Fleet",
];

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];

const HEADER_COLORS = [
  "#f4e5ff", "#e5f4ff", "#ffece5", "#d8f6cb",
  "#fff5e5", "#e5fff5", "#ffe5f0", "#e5e8ff",
];

interface PublicJob {
  id: number;
  title: string;
  category: string;
  location: string;
  job_type: string;
  vacancies: number;
  experience: string;
  salary_type: string;
  salary_min: string;
  salary_max: string;
  description: string;
  created_at: string;
  company_name: string;
  company_logo: string;
  industry: string;
}

function fmtSalary(min: string, max: string, type: string): string {
  if (!min && !max) return "Best in Industry";
  const unit = type === "Monthly" ? "/mo" : "/yr";
  if (min && max) return `₹${min} – ₹${max}${unit}`;
  return `₹${min || max}${unit}`;
}

function fmtPosted(dateStr: string): string {
  const parts = dateStr.split("/");
  if (parts.length !== 3) return dateStr;
  const [d, m, y] = parts.map(Number);
  const diff = Math.floor((Date.now() - new Date(y, m - 1, d).getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return `${diff} Days Ago`;
  if (diff < 14) return "A Week Ago";
  if (diff < 30) return `${Math.floor(diff / 7)} Weeks Ago`;
  return `${Math.floor(diff / 30)} Months Ago`;
}

// ── Quick Apply Modal ─────────────────────────────────────────────────────────

function normalisePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

interface QuickApplyModalProps {
  jobTitle: string;
  onClose: () => void;
  onLoggedIn?: () => void;
}

function QuickApplyModal({ jobTitle, onClose, onLoggedIn }: QuickApplyModalProps) {
  const router = useRouter();
  const [phoneInput, setPhoneInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    const phone = normalisePhone(phoneInput);
    const phoneErr = v.phone(phone);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    setError("");
    setLoading(true);
    try {
      const checkRes = await fetch(`${API_BASE}/api/candidate/check-phone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      if (!checkRes.ok) {
        setError("Something went wrong. Please try again.");
        return;
      }
      const checkData = await checkRes.json() as { exists: boolean };
      if (checkData.exists) {
        // Quick login
        const loginRes = await fetch(`${API_BASE}/api/candidate/quick-login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone }),
        });
        if (loginRes.ok) {
          const loginData = await loginRes.json() as { access_token: string; name: string };
          localStorage.setItem("tw_token", loginData.access_token);
          localStorage.setItem("tw_user_type", "candidate");
          localStorage.setItem("tw_user_name", loginData.name);
          onClose();
          if (onLoggedIn) onLoggedIn();
        } else {
          setError("Login failed. Please try again.");
        }
      } else {
        onClose();
        router.push(`/candidate-registration?phone=${phone}`);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Close on backdrop click
  function handleBackdropClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-[20px] p-8 w-[400px] max-w-[90vw] shadow-2xl relative">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#f5f5f5] transition-colors"
        >
          <X className="w-5 h-5 text-[#555]" />
        </button>

        <h2 className="text-[20px] font-bold text-[#111] mb-1">Enter your mobile number</h2>
        {jobTitle && (
          <p className="text-[13px] text-[#999] mb-5">
            Quick apply for: <span className="text-[#263291] font-medium">{jobTitle}</span>
          </p>
        )}

        {/* Phone input */}
        <div className="flex items-center border border-[#ddd] rounded-[8px] overflow-hidden focus-within:border-[#263291] mb-1">
          <div className="flex items-center gap-1.5 px-3 py-3 bg-[#f7f9fc] border-r border-[#ddd] shrink-0">
            <span>🇮🇳</span>
            <span className="text-[14px] text-[#555] font-medium">+91</span>
          </div>
          <input
            type="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, "").slice(0, 10))}
            onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
            placeholder="10-digit mobile number"
            className="flex-1 px-3 py-3 text-[14px] outline-none bg-transparent"
            autoFocus
          />
        </div>
        <ErrorText msg={error} />

        {/* Terms */}
        <p className="text-[11px] text-[#aaa] leading-relaxed mb-5">
          By clicking &quot;Submit&quot;, you agree to Talentwale&apos;s{" "}
          <a href="/terms" className="text-[#263291] hover:underline">Terms</a>,{" "}
          <a href="/privacy" className="text-[#263291] hover:underline">Privacy Policy</a>,{" "}
          Data Protection &amp; Consent Policy, and the DPDP Act, 2023, and consent to receive job alerts.
        </p>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3 rounded-full bg-[#eb212d] text-white font-semibold text-[15px] hover:bg-[#c91a25] transition-colors disabled:opacity-60"
        >
          {loading ? "Please wait…" : "Submit"}
        </button>
      </div>
    </div>
  );
}

// ── Job card ──────────────────────────────────────────────────────────────────

interface JobCardProps {
  job: PublicJob;
  colorIndex: number;
  onQuickApply: (title: string, id: number) => void;
  isSaved?: boolean;
  onToggleSave?: (id: number) => void;
  isApplied?: boolean;
  onApply?: (id: number) => void;
}

function JobCard({ job, colorIndex, onQuickApply, isSaved = false, onToggleSave, isApplied = false, onApply }: JobCardProps) {
  const headerBg = HEADER_COLORS[colorIndex % HEADER_COLORS.length];
  const logoSrc = job.company_logo ? `${API_BASE}${job.company_logo}` : null;

  return (
    <div className="rounded-[10px] overflow-hidden border-2 border-[#dddddd] bg-white hover:shadow-[0_4px_20px_rgba(38,50,145,0.12)] transition-shadow">
      {/* Header */}
      <div className="relative px-4 pt-3 pb-9" style={{ backgroundColor: headerBg }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={cn(
                "transition-colors",
                isSaved ? "text-[#263291]" : "text-[#999] hover:text-[#263291]"
              )}
              aria-label={isSaved ? "Unsave job" : "Save job"}
              onClick={() => onToggleSave ? onToggleSave(job.id) : onQuickApply(job.title, job.id)}
            >
              <Bookmark className={cn("w-4 h-4", isSaved && "fill-[#263291]")} />
            </button>
            <span className="text-[12px] text-[#666]">Posted {fmtPosted(job.created_at)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full text-white bg-[#263291]">
              {job.job_type || "Full-time"}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full text-white bg-[#263291]">
              Onsite
            </span>
          </div>
        </div>
        {/* Logo circle */}
        <div
          className="absolute bottom-0 left-4 translate-y-1/2 w-[56px] h-[56px] rounded-full bg-white flex items-center justify-center overflow-hidden"
          style={{ border: "2px solid #dddddd", boxShadow: "0 2px 8px rgba(38,50,145,0.12)" }}
        >
          {logoSrc ? (
            <img src={logoSrc} alt={job.company_name} className="w-full h-full object-contain p-1" />
          ) : (
            <span className="text-[18px] font-bold text-[#263291]">{job.company_name.charAt(0)}</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="pt-8 px-4 pb-4 flex flex-col gap-2">
        <div>
          <h3 className="text-[15px] font-semibold text-[#111] leading-tight cursor-pointer hover:text-[#263291] transition-colors">
            {job.title}
          </h3>
          <p className="text-[13px] text-[#666] mt-0.5">{job.company_name}</p>
        </div>

        <div className="flex flex-col gap-1.5 text-[13px] text-[#555]">
          <div className="flex flex-wrap gap-4">
            {job.experience && (
              <span className="flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#263291] shrink-0" />
                {job.experience}
              </span>
            )}
            {(job.salary_min || job.salary_max) && (
              <span className="flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5 text-[#263291] shrink-0" />
                {fmtSalary(job.salary_min, job.salary_max, job.salary_type)}
              </span>
            )}
          </div>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#263291] shrink-0" />
            {job.location}
          </span>
          {job.description && (
            <p className="text-[12px] text-[#888] line-clamp-2 mt-0.5 leading-relaxed">
              {job.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 mt-2">
          {isApplied ? (
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-green-600">
              <CheckCircle2 className="w-4 h-4" />
              Applied ✓
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onApply ? onApply(job.id) : onQuickApply(job.title, job.id)}
              className="text-[13px] font-semibold px-4 py-1.5 rounded-[5px] bg-[#eb212d] text-white hover:bg-[#c91a25] transition-colors"
            >
              Quick Apply
            </button>
          )}
          <span className="text-[12px] text-[#888] flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            Vacancy: {job.vacancies}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Filter accordion ──────────────────────────────────────────────────────────

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#eeeeee] py-3">
      <button
        type="button"
        className="w-full flex items-center justify-between text-[13px] font-semibold text-[#333]"
        onClick={() => setOpen((o) => !o)}
      >
        {title}
        <ChevronDown className={cn("w-4 h-4 text-[#999] transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function CheckOption({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center gap-2 py-1 cursor-pointer group">
      <input type="checkbox" checked={checked} onChange={onChange} className="w-3.5 h-3.5 accent-[#263291] cursor-pointer" />
      <span className="text-[13px] text-[#555] group-hover:text-[#263291] transition-colors">{label}</span>
    </label>
  );
}

// ── Main listing component ────────────────────────────────────────────────────

const PER_PAGE = 10;

function JobsListingContent() {
  const searchParams = useSearchParams();

  // Read initial values from URL (set by hero wizard or search bar)
  const initIndustry = (searchParams.get("i") || "").replace(/\b\w/g, (c) => c.toUpperCase());
  const initLocation = searchParams.get("location") || "";
  const initDept = searchParams.get("department") || "";
  const initQ = searchParams.get("q") || "";

  const [selIndustries, setSelIndustries] = useState<string[]>(initIndustry ? [initIndustry] : []);
  const [selDepts, setSelDepts] = useState<string[]>(initDept ? [initDept] : []);
  const [selJobTypes, setSelJobTypes] = useState<string[]>([]);
  const [locationSearch, setLocationSearch] = useState(initLocation);
  const [keyword, setKeyword] = useState(initQ);
  const [industrySearch, setIndustrySearch] = useState("");
  const [deptSearch, setDeptSearch] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalVacancies, setTotalVacancies] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // null = modal closed, otherwise = job title shown (empty string for bookmark modal)
  const [quickApplyJob, setQuickApplyJob] = useState<string | null>(null);
  // id of the job the modal was triggered for (used to apply after login)
  const [pendingJobId, setPendingJobId] = useState<number | null>(null);

  // Candidate login state
  const [isCandidateLoggedIn, setIsCandidateLoggedIn] = useState(false);
  const [candidateToken, setCandidateToken] = useState("");
  const [savedJobIds, setSavedJobIds] = useState<Set<number>>(new Set());
  const [appliedJobIds, setAppliedJobIds] = useState<Set<number>>(new Set());

  // Check login on mount and load saved/applied
  useEffect(() => {
    const tkn = localStorage.getItem("tw_token") ?? "";
    const userType = localStorage.getItem("tw_user_type") ?? "";
    if (tkn && userType === "candidate") {
      setIsCandidateLoggedIn(true);
      setCandidateToken(tkn);
      loadCandidateState(tkn);
    }
  }, []);

  async function loadCandidateState(tkn: string) {
    try {
      const headers = { Authorization: `Bearer ${tkn}` };
      const [savedRes, appliedRes] = await Promise.all([
        fetch(`${API_BASE}/api/candidate/saved-jobs`, { headers }),
        fetch(`${API_BASE}/api/candidate/applied-jobs`, { headers }),
      ]);
      if (savedRes.ok) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const sv: any[] = await savedRes.json();
        setSavedJobIds(new Set(sv.map((j) => j.id as number)));
      }
      if (appliedRes.ok) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const ap: any[] = await appliedRes.json();
        setAppliedJobIds(new Set(ap.map((j) => j.id as number)));
      }
    } catch { /* best-effort */ }
  }

  async function handleToggleSave(jobId: number) {
    if (!isCandidateLoggedIn) {
      const job = jobs.find((j) => j.id === jobId);
      setQuickApplyJob(job?.title ?? "");
      setPendingJobId(jobId);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/candidate/jobs/${jobId}/save`, {
        method: "POST",
        headers: { Authorization: `Bearer ${candidateToken}` },
      });
      if (res.ok) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = await res.json() as any;
        setSavedJobIds((prev) => {
          const next = new Set(prev);
          if (data.saved) next.add(jobId); else next.delete(jobId);
          return next;
        });
      }
    } catch { /* best-effort */ }
  }

  async function handleApply(jobId: number) {
    if (!isCandidateLoggedIn) {
      const job = jobs.find((j) => j.id === jobId);
      setQuickApplyJob(job?.title ?? "");
      setPendingJobId(jobId);
      return;
    }
    if (appliedJobIds.has(jobId)) return;
    try {
      const res = await fetch(`${API_BASE}/api/candidate/jobs/${jobId}/apply`, {
        method: "POST",
        headers: { Authorization: `Bearer ${candidateToken}` },
      });
      if (res.ok) {
        setAppliedJobIds((prev) => new Set([...prev, jobId]));
      }
    } catch { /* best-effort */ }
  }

  // Called when modal triggers apply for a specific job (non-logged-in flow)
  function handleQuickApplyClick(title: string, jobId: number) {
    setQuickApplyJob(title);
    setPendingJobId(jobId);
  }

  // After modal logs in, refresh state and apply pending job
  async function handleModalLoggedIn() {
    const tkn = localStorage.getItem("tw_token") ?? "";
    const userType = localStorage.getItem("tw_user_type") ?? "";
    if (tkn && userType === "candidate") {
      setIsCandidateLoggedIn(true);
      setCandidateToken(tkn);
      await loadCandidateState(tkn);
      // Apply pending job if any
      if (pendingJobId !== null) {
        try {
          await fetch(`${API_BASE}/api/candidate/jobs/${pendingJobId}/apply`, {
            method: "POST",
            headers: { Authorization: `Bearer ${tkn}` },
          });
          setAppliedJobIds((prev) => new Set([...prev, pendingJobId]));
        } catch { /* best-effort */ }
        setPendingJobId(null);
      }
    }
  }

  // Stable keys for useEffect deps (avoid Set/Array reference instability)
  const filterKey = useMemo(
    () =>
      JSON.stringify({
        i: [...selIndustries].sort(),
        d: [...selDepts].sort(),
        t: [...selJobTypes].sort(),
        loc: locationSearch,
        q: keyword,
        sort,
      }),
    [selIndustries, selDepts, selJobTypes, locationSearch, keyword, sort]
  );

  useEffect(() => {
    let cancelled = false;

    async function doFetch() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          industry: selIndustries.join(","),
          department: selDepts.join(","),
          location: locationSearch.trim(),
          job_type: selJobTypes.join(","),
          q: keyword.trim(),
          sort,
          page: String(page),
          per_page: String(PER_PAGE),
        });
        const res = await fetch(`${API_BASE}/api/jobs?${params}`);
        if (!cancelled && res.ok) {
          const data = await res.json();
          setJobs(data.jobs ?? []);
          setTotalJobs(data.total_jobs ?? 0);
          setTotalVacancies(data.total_vacancies ?? 0);
        }
      } catch {
        if (!cancelled) { setJobs([]); setTotalJobs(0); setTotalVacancies(0); }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    doFetch();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey, page]);

  // Reset page when filter changes
  const prevFilterKey = useMemo(() => filterKey, [filterKey]);
  useEffect(() => {
    setPage(1);
  }, [prevFilterKey]);

  const totalPages = Math.max(1, Math.ceil(totalJobs / PER_PAGE));

  function toggleIndustry(v: string) {
    setSelIndustries((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));
    setPage(1);
  }
  function toggleDept(v: string) {
    setSelDepts((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));
    setPage(1);
  }
  function toggleType(v: string) {
    setSelJobTypes((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));
    setPage(1);
  }
  function clearAll() {
    setSelIndustries([]); setSelDepts([]); setSelJobTypes([]);
    setLocationSearch(""); setKeyword(""); setPage(1);
  }

  const activeFilters = [
    ...selIndustries.map((v) => ({ key: `i:${v}`, label: v, remove: () => toggleIndustry(v) })),
    ...selDepts.map((v) => ({ key: `d:${v}`, label: v, remove: () => toggleDept(v) })),
    ...selJobTypes.map((v) => ({ key: `t:${v}`, label: v, remove: () => toggleType(v) })),
    ...(locationSearch ? [{ key: "loc", label: locationSearch, remove: () => { setLocationSearch(""); setPage(1); } }] : []),
    ...(keyword ? [{ key: "q", label: `"${keyword}"`, remove: () => { setKeyword(""); setPage(1); } }] : []),
  ];

  const filteredIndustries = INDUSTRIES.filter((i) => i.toLowerCase().includes(industrySearch.toLowerCase()));
  const filteredDepts = DEPARTMENTS.filter((d) => d.toLowerCase().includes(deptSearch.toLowerCase()));

  // Pagination page numbers
  const startPage = Math.max(1, Math.min(page - 2, totalPages - 4));
  const endPage = Math.min(totalPages, startPage + 4);
  const pageNumbers = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);

  const pageTitle = selIndustries.length > 0 ? `${selIndustries[0]} Jobs` : "All Jobs";

  return (
    <>
      {quickApplyJob !== null && (
        <QuickApplyModal
          jobTitle={quickApplyJob}
          onClose={() => { setQuickApplyJob(null); setPendingJobId(null); }}
          onLoggedIn={handleModalLoggedIn}
        />
      )}
      <Navbar />
      <main className="bg-[#f7f9fc] min-h-screen">
        {/* Title bar */}
        <div className="bg-[#263291] py-8">
          <div className="max-w-[1260px] mx-auto px-4">
            <h1 className="text-[28px] font-semibold text-white">{pageTitle}</h1>
            <p className="text-white/70 text-[14px] mt-1">
              {loading
                ? "Loading…"
                : `${totalJobs.toLocaleString()} Jobs / ${totalVacancies.toLocaleString()} Vacancies`}
            </p>
          </div>
        </div>

        <div className="max-w-[1260px] mx-auto px-4 py-6">
          {/* Mobile filter toggle */}
          <button
            type="button"
            className="flex items-center gap-2 mb-4 text-[13px] font-medium text-[#263291] border border-[#263291] px-3 py-1.5 rounded-[5px] lg:hidden"
            onClick={() => setSidebarOpen((o) => !o)}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters{activeFilters.length > 0 && ` (${activeFilters.length})`}
          </button>

          <div className="flex gap-6 items-start relative">
            {/* Sidebar */}
            <aside
              className={cn(
                "w-[260px] shrink-0 bg-white rounded-[10px] border border-[#eeeeee] p-4 overflow-y-auto max-h-[calc(100vh-120px)]",
                "sticky top-[88px]",
                "hidden lg:block",
                sidebarOpen && "!block fixed inset-4 top-[76px] z-50 shadow-2xl"
              )}
            >
              {/* Close on mobile */}
              {sidebarOpen && (
                <div className="flex justify-between items-center mb-3 lg:hidden">
                  <span className="text-[14px] font-semibold text-[#333]">Filters</span>
                  <button type="button" onClick={() => setSidebarOpen(false)}>
                    <X className="w-5 h-5 text-[#555]" />
                  </button>
                </div>
              )}

              {/* Active filter pills */}
              {activeFilters.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-semibold text-[#333]">
                      Active Filters ({activeFilters.length})
                    </span>
                    <button type="button" className="text-[12px] text-[#eb212d] hover:underline" onClick={clearAll}>
                      Clear all
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeFilters.map((f) => (
                      <span key={f.key} className="flex items-center gap-1 bg-[#f0f3ff] text-[#263291] text-[11px] font-medium px-2 py-0.5 rounded-full">
                        {f.label}
                        <button type="button" onClick={f.remove} className="hover:text-[#eb212d] transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Keyword search */}
              <div className="pb-3 border-b border-[#eeeeee] mb-1">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#aaa] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Skills, title, company…"
                    value={keyword}
                    onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
                    className="w-full pl-7 pr-2 py-1.5 text-[12px] border border-[#ddd] rounded-[5px] focus:outline-none focus:border-[#263291]"
                  />
                </div>
              </div>

              {/* Industry */}
              <FilterSection title="Industry Preference">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 text-[#aaa] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search industry…"
                    value={industrySearch}
                    onChange={(e) => setIndustrySearch(e.target.value)}
                    className="w-full pl-7 pr-2 py-1.5 text-[12px] border border-[#ddd] rounded-[5px] focus:outline-none focus:border-[#263291]"
                  />
                </div>
                <div className="max-h-[200px] overflow-y-auto">
                  {filteredIndustries.map((ind) => (
                    <CheckOption key={ind} label={ind} checked={selIndustries.includes(ind)} onChange={() => toggleIndustry(ind)} />
                  ))}
                </div>
              </FilterSection>

              {/* Location */}
              <FilterSection title="Location">
                <input
                  type="text"
                  placeholder="e.g. Ahmedabad, Gujarat"
                  value={locationSearch}
                  onChange={(e) => { setLocationSearch(e.target.value); setPage(1); }}
                  className="w-full px-2.5 py-1.5 text-[12px] border border-[#ddd] rounded-[5px] focus:outline-none focus:border-[#263291]"
                />
              </FilterSection>

              {/* Department */}
              <FilterSection title="Department">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 text-[#aaa] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search department…"
                    value={deptSearch}
                    onChange={(e) => setDeptSearch(e.target.value)}
                    className="w-full pl-7 pr-2 py-1.5 text-[12px] border border-[#ddd] rounded-[5px] focus:outline-none focus:border-[#263291]"
                  />
                </div>
                <div className="max-h-[180px] overflow-y-auto">
                  {filteredDepts.map((dept) => (
                    <CheckOption key={dept} label={dept} checked={selDepts.includes(dept)} onChange={() => toggleDept(dept)} />
                  ))}
                </div>
              </FilterSection>

              {/* Employment type */}
              <FilterSection title="Employment Type">
                {JOB_TYPES.map((jt) => (
                  <CheckOption key={jt} label={jt} checked={selJobTypes.includes(jt)} onChange={() => toggleType(jt)} />
                ))}
              </FilterSection>
            </aside>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {/* Sort bar */}
              <div className="flex items-center justify-between mb-4 bg-white rounded-[10px] border border-[#eeeeee] px-4 py-3">
                <span className="text-[13px] text-[#555]">
                  {loading ? "Loading…" : `Found ${totalJobs} Jobs / ${totalVacancies} Vacancies`}
                </span>
                <button
                  type="button"
                  className="flex items-center gap-1.5 text-[12px] font-medium text-[#263291] border border-[#263291] px-2.5 py-1 rounded-[5px] hover:bg-[#263291] hover:text-white transition-colors"
                  onClick={() => { setSort((s) => (s === "newest" ? "oldest" : "newest")); setPage(1); }}
                >
                  {sort === "newest" ? "Newest First" : "Oldest First"}
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Job cards */}
              {loading ? (
                <div className="flex flex-col gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-[240px] rounded-[10px] bg-white border-2 border-[#eeeeee] animate-pulse" />
                  ))}
                </div>
              ) : jobs.length === 0 ? (
                <div className="bg-white rounded-[10px] border border-[#eeeeee] py-16 flex flex-col items-center gap-3">
                  <Building2 className="w-14 h-14 text-[#ddd]" />
                  <p className="text-[15px] font-medium text-[#666]">No jobs found</p>
                  <p className="text-[13px] text-[#999]">Try adjusting your filters or check back later</p>
                  {activeFilters.length > 0 && (
                    <button type="button" onClick={clearAll} className="mt-2 text-[13px] font-medium text-[#263291] border border-[#263291] px-4 py-1.5 rounded-[5px] hover:bg-[#263291] hover:text-white transition-colors">
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {jobs.slice(0, 4).map((job, idx) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        colorIndex={idx}
                        onQuickApply={handleQuickApplyClick}
                        isSaved={savedJobIds.has(job.id)}
                        onToggleSave={handleToggleSave}
                        isApplied={appliedJobIds.has(job.id)}
                        onApply={handleApply}
                      />
                    ))}
                  </div>

                  {/* Mid-page CTA */}
                  {jobs.length > 4 && (
                    <div className="my-5 rounded-[10px] bg-[#f0f3ff] border border-[#c5cae9] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <p className="text-[15px] font-semibold text-[#263291]">Find the Right Job for You</p>
                        <p className="text-[13px] text-[#555] mt-0.5">
                          Create your account and start connecting with top employers today
                        </p>
                      </div>
                      <a
                        href="/login"
                        className="shrink-0 text-[13px] font-semibold px-5 py-2 rounded-[5px] bg-[#263291] text-white hover:bg-[#1e2875] transition-colors whitespace-nowrap"
                      >
                        Create Account
                      </a>
                    </div>
                  )}

                  {jobs.length > 4 && (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                      {jobs.slice(4).map((job, idx) => (
                        <JobCard
                          key={job.id}
                          job={job}
                          colorIndex={idx + 4}
                          onQuickApply={handleQuickApplyClick}
                          isSaved={savedJobIds.has(job.id)}
                          onToggleSave={handleToggleSave}
                          isApplied={appliedJobIds.has(job.id)}
                          onApply={handleApply}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="w-8 h-8 flex items-center justify-center rounded border border-[#ddd] text-[#555] disabled:opacity-40 hover:border-[#263291] hover:text-[#263291] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {pageNumbers.map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setPage(pg)}
                      className={cn(
                        "w-8 h-8 flex items-center justify-center rounded border text-[13px] transition-colors",
                        pg === page
                          ? "bg-[#263291] border-[#263291] text-white"
                          : "border-[#ddd] text-[#555] hover:border-[#263291] hover:text-[#263291]"
                      )}
                    >
                      {pg}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="w-8 h-8 flex items-center justify-center rounded border border-[#ddd] text-[#555] disabled:opacity-40 hover:border-[#263291] hover:text-[#263291] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function JobsListingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f9fc]" />}>
      <JobsListingContent />
    </Suspense>
  );
}
