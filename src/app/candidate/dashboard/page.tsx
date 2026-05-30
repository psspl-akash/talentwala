"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard, Briefcase, Building2, LogOut,
  Search, ChevronDown, MapPin, IndianRupee,
  Bookmark, Phone, Sparkles, FileText, Bell,
  CheckCircle2, ChevronLeft, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Footer } from "@/components/Footer";

const JOBS_PER_PAGE = 3;

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ── Types ─────────────────────────────────────────────────────────────────────

interface DashboardStats {
  suggested_jobs: number;
  applied_jobs: number;
  saved_jobs: number;
  upcoming_interviews: number;
  profile_completion: number;
  name: string;
  current_designation: string;
  email: string;
  phone: string;
  skills: string;
  is_registered: boolean;
}

interface SuggestedJob {
  id: number;
  title: string;
  location: string;
  job_type: string;
  experience: string;
  salary_min: string;
  salary_max: string;
  salary_type: string;
  company_name: string;
  company_logo: string;
  industry: string;
}

interface AppliedJob extends SuggestedJob {
  status: string;
  applied_at: string;
}

interface SavedJob extends SuggestedJob {
  saved_at: string;
}

interface TopCompany {
  id: number;
  company: string;
  logo: string;
  industry: string;
  job_count: number;
}

// ── Completion ring ───────────────────────────────────────────────────────────

function CompletionRing({ percent }: { percent: number }) {
  const size = 100;
  const strokeWidth = 6;
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - percent / 100);
  const color = percent < 40 ? "#eb212d" : percent < 75 ? "#f59e0b" : "#4ade80";
  return (
    <svg width={size} height={size} className="absolute inset-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={strokeWidth} stroke="#f0f0f0" fill="none" />
      <circle
        cx={size / 2} cy={size / 2} r={r} strokeWidth={strokeWidth} fill="none"
        stroke={color}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-700"
      />
    </svg>
  );
}

// ── Job card ──────────────────────────────────────────────────────────────────

const CARD_ACCENTS = [
  { top: "bg-purple-50", border: "border-purple-200" },
  { top: "bg-blue-50", border: "border-blue-200" },
  { top: "bg-orange-50", border: "border-orange-200" },
  { top: "bg-teal-50", border: "border-teal-200" },
  { top: "bg-pink-50", border: "border-pink-200" },
  { top: "bg-indigo-50", border: "border-indigo-200" },
];

function fmtSalary(min: string, max: string, type: string) {
  if (!min && !max) return "Best in Industry";
  const unit = type === "Monthly" ? "/mo" : "/yr";
  const fmt = (v: string) => Number(v).toLocaleString("en-IN");
  if (min && max) return `₹${fmt(min)} – ₹${fmt(max)}${unit}`;
  return `₹${fmt(min || max)}${unit}`;
}

interface JobCardProps {
  job: SuggestedJob;
  idx: number;
  isSaved: boolean;
  onToggleSave: () => void;
  isApplied: boolean;
  onApply: () => void;
  appliedBadge?: string; // e.g. "Applied" status text for applied tab
}

function JobCard({ job, idx, isSaved, onToggleSave, isApplied, onApply, appliedBadge }: JobCardProps) {
  const acc = CARD_ACCENTS[idx % CARD_ACCENTS.length];
  const logo = job.company_logo ? `${API_BASE}${job.company_logo}` : null;

  return (
    <div className={cn("rounded-[12px] bg-white hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all flex flex-col overflow-hidden relative border-2 border-transparent hover:border-[#263291]/10", acc.border)}>
      {/* Top Border Accent */}
      <div className={cn("h-[4px] w-full absolute top-0 left-0")} style={{ backgroundColor: acc.border.includes('purple') ? '#c084fc' : acc.border.includes('orange') ? '#fb923c' : acc.border.includes('blue') ? '#60a5fa' : acc.border.includes('teal') ? '#2dd4bf' : acc.border.includes('pink') ? '#f472b6' : '#818cf8' }}></div>

      {/* Bookmark */}
      <button
        type="button"
        onClick={onToggleSave}
        className={cn(
          "absolute top-4 right-4 transition-colors bg-white rounded-md p-1.5 shadow-sm border border-[#eaeaea]",
          isSaved ? "text-[#263291]" : "text-[#ccc] hover:text-[#263291]"
        )}
        title={isSaved ? "Remove from saved" : "Save job"}
      >
        <Bookmark className={cn("w-[16px] h-[16px]", isSaved && "fill-[#263291]")} />
      </button>

      {/* Header */}
      <div className="px-5 pt-6 pb-3 flex items-start justify-between">
        <div className="w-[52px] h-[52px] rounded-[8px] bg-white border border-[#eaeaea] flex items-center justify-center overflow-hidden shrink-0 shadow-sm p-1.5">
          {logo
            ? <img src={logo} alt={job.company_name} className="w-full h-full object-contain" />
            : <span className="text-[18px] font-bold text-[#263291]">{job.company_name.charAt(0)}</span>
          }
        </div>
        <div className="flex items-center gap-2 pt-1 mr-10">
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-[4px] bg-[#5a8bfa] text-white whitespace-nowrap leading-none tracking-wide">
            {job.job_type || "Full-time"}
          </span>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-[4px] bg-[#c084fc] text-white whitespace-nowrap leading-none tracking-wide">
            Onsite
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex flex-col px-5 pb-5 mt-1">
        <h4 className="text-[17px] font-bold text-[#111] leading-tight line-clamp-1 mb-1.5">{job.title}</h4>
        <p className="text-[12px] font-semibold text-[#888] mb-5 uppercase tracking-wider">{job.company_name}</p>

        <div className="flex flex-col gap-2.5 text-[13px] text-[#555] mb-6">
          {job.experience && (
            <span className="flex items-center gap-3">
              <Briefcase className="w-[16px] h-[16px] text-[#999] shrink-0" />
              {job.experience}
            </span>
          )}
          {(job.salary_min || job.salary_max) && (
            <span className="flex items-center gap-3">
              <IndianRupee className="w-[16px] h-[16px] text-[#999] shrink-0" />
              {fmtSalary(job.salary_min, job.salary_max, job.salary_type)}
            </span>
          )}
          <span className="flex items-center gap-3">
            <MapPin className="w-[16px] h-[16px] text-[#999] shrink-0" />
            <span className="truncate">{job.location}</span>
          </span>
        </div>

        <hr className="border-[#f0f0f0] mb-4 w-full" />

        <div className="mt-auto flex items-center gap-3">
          {appliedBadge ? (
            <span className="flex items-center gap-1.5 text-[13px] font-bold text-green-600">
              <CheckCircle2 className="w-[16px] h-[16px]" />
              {appliedBadge}
            </span>
          ) : isApplied ? (
            <span className="flex items-center gap-1.5 text-[13px] font-bold text-green-600">
              <CheckCircle2 className="w-[16px] h-[16px]" />
              Applied ✓
            </span>
          ) : (
            <button
              type="button"
              onClick={onApply}
              className="flex items-center gap-2 text-[14px] font-bold text-[#eb212d] border-[1.5px] border-[#eb212d] rounded-[6px] py-2 hover:bg-[#eb212d] hover:text-white transition-colors w-[140px] justify-center"
            >
              <Sparkles className="w-[16px] h-[16px]" />
              Quick Apply
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main dashboard ────────────────────────────────────────────────────────────

export default function CandidateDashboard() {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [jobs, setJobs] = useState<SuggestedJob[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<AppliedJob[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<Set<number>>(new Set());
  const [appliedJobIds, setAppliedJobIds] = useState<Set<number>>(new Set());
  const [companies, setCompanies] = useState<TopCompany[]>([]);
  const [activeTab, setActiveTab] = useState<"suggested" | "applied" | "saved">("suggested");
  const [tabPage, setTabPage] = useState(1);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState("");
  // Initialise from localStorage lazily (avoids setState-in-effect lint error)
  const [userName, setUserName] = useState<string>(() =>
    typeof window !== "undefined" ? localStorage.getItem("tw_user_name") ?? "" : ""
  );
  const [token] = useState<string>(() =>
    typeof window !== "undefined" ? localStorage.getItem("tw_token") ?? "" : ""
  );

  async function loadAll(tkn: string) {
    try {
      const headers = { Authorization: `Bearer ${tkn}` };
      const [statsRes, jobsRes, compRes, savedRes, appliedRes] = await Promise.all([
        fetch(`${API_BASE}/api/candidate/dashboard/stats`, { headers }),
        fetch(`${API_BASE}/api/candidate/suggested-jobs?limit=12`, { headers }),
        fetch(`${API_BASE}/api/candidate/top-companies?limit=8`),
        fetch(`${API_BASE}/api/candidate/saved-jobs`, { headers }),
        fetch(`${API_BASE}/api/candidate/applied-jobs`, { headers }),
      ]);
      if (statsRes.ok) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const d = await statsRes.json() as any;
        setStats(d);
        if (d.name) setUserName(d.name);
      }
      if (jobsRes.ok) setJobs(await jobsRes.json());
      if (compRes.ok) setCompanies(await compRes.json());
      if (savedRes.ok) {
        const sv: SavedJob[] = await savedRes.json();
        setSavedJobs(sv);
        setSavedJobIds(new Set(sv.map((j) => j.id)));
      }
      if (appliedRes.ok) {
        const ap: AppliedJob[] = await appliedRes.json();
        setAppliedJobs(ap);
        setAppliedJobIds(new Set(ap.map((j) => j.id)));
      }
    } catch { /* backend offline */ }
  }

  useEffect(() => {
    const userType = localStorage.getItem("tw_user_type");
    if (!token || userType !== "candidate") {
      router.replace("/login");
      return;
    }
    void loadAll(token); // eslint-disable-line react-hooks/set-state-in-effect
  }, [router, token]);

  async function handleToggleSave(jobId: number) {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/candidate/jobs/${jobId}/save`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = await res.json() as any;
        setSavedJobIds((prev) => {
          const next = new Set(prev);
          if (data.saved) {
            next.add(jobId);
          } else {
            next.delete(jobId);
          }
          return next;
        });
        // Refresh saved jobs list
        const svRes = await fetch(`${API_BASE}/api/candidate/saved-jobs`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (svRes.ok) {
          const sv: SavedJob[] = await svRes.json();
          setSavedJobs(sv);
          setSavedJobIds(new Set(sv.map((j) => j.id)));
        }
      }
    } catch { /* best-effort */ }
  }

  async function handleApply(jobId: number) {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/candidate/jobs/${jobId}/apply`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setAppliedJobIds((prev) => new Set([...prev, jobId]));
        // Refresh applied jobs list
        const apRes = await fetch(`${API_BASE}/api/candidate/applied-jobs`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (apRes.ok) {
          const ap: AppliedJob[] = await apRes.json();
          setAppliedJobs(ap);
          setAppliedJobIds(new Set(ap.map((j) => j.id)));
        }
      }
    } catch { /* best-effort */ }
  }

  function logout() {
    ["tw_token", "tw_user_type", "tw_user_name", "tw_user_permissions", "tw_is_sub_user"].forEach((k) =>
      localStorage.removeItem(k)
    );
    router.push("/");
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) router.push(`/jobs-listing?q=${encodeURIComponent(search.trim())}`);
  }

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const [activeNav, setActiveNav] = useState("Dashboard");
  const jobsRef = useRef<HTMLDivElement>(null);
  const companiesRef = useRef<HTMLDivElement>(null);

  // Track which section is in view as user scrolls
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (entry.target.id === "jobs") setActiveNav("Jobs");
            else if (entry.target.id === "top-companies") setActiveNav("Top Companies");
            else if (entry.target.id === "dashboard-top") setActiveNav("Dashboard");
          }
        });
      },
      { threshold: 0.3 }
    );
    if (jobsRef.current) observer.observe(jobsRef.current);
    if (companiesRef.current) observer.observe(companiesRef.current);
    return () => observer.disconnect();
  }, []);

  const completion = stats?.profile_completion ?? 0;
  const displayName = stats?.name || userName;
  const designation = stats?.current_designation || "";

  const STATS_CARDS = [
    { label: "Suggested Jobs", value: stats?.suggested_jobs ?? 0, icon: Sparkles, bg: "bg-purple-50", ibg: "bg-purple-100", ic: "text-purple-500" },
    { label: "Applied Job", value: stats?.applied_jobs ?? 0, icon: FileText, bg: "bg-indigo-50", ibg: "bg-indigo-100", ic: "text-indigo-500" },
    { label: "Saved Job", value: stats?.saved_jobs ?? 0, icon: Bookmark, bg: "bg-sky-50", ibg: "bg-sky-100", ic: "text-sky-500" },
    { label: "Upcoming Interview", value: stats?.upcoming_interviews ?? 0, icon: Phone, bg: "bg-green-50", ibg: "bg-green-100", ic: "text-green-600" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fa]">
      {/* ═══════════════════ HEADER ═══════════════════ */}
      <header className="sticky top-0 z-20 h-[76px] bg-white shadow-sm shrink-0 flex items-center justify-between px-6 lg:px-10">
        <div className="flex items-center gap-12">
          <Link href="/" className="shrink-0">
            <Image src="/images/talentwale-logo.svg" alt="Talentwale" width={170} height={22} priority />
          </Link>
          <form onSubmit={handleSearch} className="hidden md:block w-[400px]">
            <div className="flex items-center gap-2 bg-white border border-[#e0e0e0] rounded-full px-5 py-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs here"
                className="flex-1 text-[14px] bg-transparent outline-none text-[#333] placeholder:text-[#999] min-w-0"
              />
              <button type="submit" className="shrink-0 cursor-pointer text-[#263291]">
                <Search className="w-[18px] h-[18px]" />
              </button>
            </div>
          </form>
        </div>

        <div className="flex items-center gap-7">
          <div className="hidden lg:flex items-center gap-8">
            <Link href="/candidate/dashboard" className="text-[14px] font-bold text-[#263291] border-b-[3px] border-[#263291] pb-1">
              Dashboard
            </Link>
            <Link href="#" className="text-[14px] font-medium text-[#555] hover:text-[#263291] transition-colors pb-1">
              Messages
            </Link>
            <Link href="/candidate/profile" className="text-[14px] font-medium text-[#555] hover:text-[#263291] transition-colors border-b-[3px] border-transparent hover:border-[#263291] pb-1">
              Profile
            </Link>
          </div>

          <div className="w-[1px] h-[30px] bg-[#eaeaea] hidden lg:block"></div>

          <button type="button" className="relative p-2 text-[#555] hover:text-[#263291] transition-colors rounded-full hover:bg-gray-100 cursor-pointer" hidden>
            <Bell className="w-[22px] h-[22px]" />
            <span className="absolute top-1.5 right-1.5 w-[9px] h-[9px] bg-[#eb212d] rounded-full border-2 border-white"></span>
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="flex items-center gap-2 cursor-pointer bg-transparent hover:bg-gray-50 px-2 py-1.5 rounded-full transition-colors"
            >
              <div className="w-[36px] h-[36px] rounded-full bg-[#263291] flex items-center justify-center text-white text-[13px] font-bold shrink-0 overflow-hidden border-2 border-transparent">
                <Image src="/images/banner-image.png" alt="Profile" width={36} height={36} className="object-cover w-full h-full" />
              </div>
              <div className="hidden sm:flex flex-col items-start mr-1">
                <span className="text-[13px] font-bold text-[#222] max-w-[100px] truncate leading-tight">
                  {displayName}
                </span>
              </div>
              <ChevronDown className={cn("w-[18px] h-[18px] text-[#555] transition-transform shrink-0", dropdownOpen && "rotate-180")} />
            </button>

            {dropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-[180px] bg-white rounded-[10px] shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-[#eeeeee] z-50 py-2">
                <Link
                  href="/candidate/account-settings"
                  className="block px-4 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f8f9ff] hover:text-[#263291] transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  Account Settings
                </Link>
                <div className="w-full h-[1px] bg-[#f0f0f0] my-1"></div>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full text-left px-4 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#fff5f5] hover:text-[#eb212d] transition-colors"
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ═══════════════════ BODY ═══════════════════ */}
      <div className="flex flex-1 relative">
        <div className="absolute top-0 left-0 w-full h-[350px] bg-gradient-to-b from-[#f0f2ff] to-transparent pointer-events-none z-0" />

        {/* ═══════════════════ LEFT SIDEBAR ═══════════════════ */}
        <div className="w-[280px] shrink-0 pl-6 lg:pl-10 py-8 sticky top-[76px] self-start max-h-[calc(100vh-76px)] overflow-y-auto z-10">
          <aside className="bg-[#263291] rounded-[16px] flex flex-col overflow-hidden shadow-[0_12px_40px_rgba(38,50,145,0.25)] pb-5 border border-[#1e2875]">
            {/* White Profile Card */}
            <div className="bg-white rounded-[16px] m-4 p-6 flex flex-col items-center shadow-sm">
              <div className="relative w-[100px] h-[100px] flex items-center justify-center mb-6">
                <CompletionRing percent={completion} />
                <div className="relative z-10 w-[84px] h-[84px] rounded-full bg-[#263291] flex items-center justify-center text-white text-[22px] font-bold overflow-hidden shadow-sm">
                  <Image src="/images/banner-image.png" alt="Profile" width={84} height={84} className="object-cover w-full h-full" />
                </div>
                <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 z-20 bg-[#eb212d] text-white text-[13px] font-bold rounded-[16px] px-3 py-1 shadow-sm whitespace-nowrap tracking-wide">
                  {completion}%
                </div>
              </div>

              <div className="text-center w-full mt-1">
                <p className="text-[20px] font-bold text-[#263291] leading-tight truncate">{displayName}</p>
                <p className="text-[14px] text-[#666] leading-tight truncate mt-1.5">{designation || "Add Designation"}</p>
              </div>

              {completion < 100 && (
                <Link
                  href="/candidate/profile"
                  className="w-full text-center text-[14px] font-bold py-3 mt-6 rounded-[8px] bg-[#263291] text-white hover:bg-[#1e2875] hover:shadow-md transition-all"
                >
                  Complete Profile
                </Link>
              )}
            </div>

            {/* Nav */}
            <nav className="flex flex-col gap-2 px-4 mt-4">
              {[
                { label: "Dashboard", icon: LayoutDashboard, ref: null, id: "dashboard-top" },
                { label: "Jobs", icon: Briefcase, ref: jobsRef, id: "jobs" },
                { label: "Top Companies", icon: Building2, ref: companiesRef, id: "top-companies" },
              ].map(({ label, icon: Icon, ref: sRef, id }) => {
                const isActive = activeNav === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setActiveNav(label);
                      const el = sRef?.current ?? document.getElementById(id);
                      el?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={cn(
                      "flex items-center gap-3.5 px-5 py-3.5 rounded-[10px] text-[15px] font-semibold transition-all text-left",
                      isActive
                        ? "bg-white text-[#263291] shadow-sm"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    )}
                  >
                    <Icon className={cn("w-[20px] h-[20px] shrink-0", isActive ? "text-[#263291]" : "text-white/80")} />
                    {label}
                  </button>
                );
              })}
            </nav>

            <div className="mt-8 px-4">
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-3.5 px-5 py-3.5 w-full rounded-[10px] text-[15px] font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                <LogOut className="w-[20px] h-[20px] shrink-0 text-white/80" />
                Log Out
              </button>
            </div>
          </aside>
        </div>

        {/* ═══════════════════ MAIN CONTENT ═══════════════════ */}
        <main id="dashboard-top" className="flex-1 px-6 lg:px-8 py-8 relative z-10 min-w-0">

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {STATS_CARDS.map(({ label, value, icon: Icon, ibg, ic }) => {
              const accentColor = ic.includes('purple') ? '#c084fc' : ic.includes('indigo') ? '#818cf8' : ic.includes('sky') ? '#38bdf8' : '#4ade80';
              return (
                <div key={label} className="rounded-[16px] bg-white border border-[#eaeaea] shadow-sm flex items-center p-6 relative overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute left-0 top-0 bottom-0 w-[5px]" style={{ backgroundColor: accentColor }}></div>

                  <div className="flex-1 ml-3">
                    <p className="text-[14px] font-bold text-[#666] mb-1.5 leading-tight">{label}</p>
                    <p className="text-[32px] font-extrabold text-[#111] leading-none">{value}</p>
                  </div>
                  <div className={cn("w-[52px] h-[52px] rounded-full flex items-center justify-center shrink-0 ml-4 transition-transform group-hover:scale-110 shadow-sm", ibg)}>
                    <Icon className={cn("w-[26px] h-[26px]", ic)} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Jobs for you */}
          <div id="jobs" ref={jobsRef} className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-[26px] font-bold text-[#111]">Jobs for you</h2>
            </div>

            <div className="flex items-center justify-between border-b-2 border-[#eaeaea] mb-8">
              <div className="flex items-center gap-6">
                {(["suggested", "applied", "saved"] as const).map((tab) => {
                  const count = tab === "suggested" ? jobs.length : tab === "applied" ? appliedJobs.length : savedJobs.length;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => { setActiveTab(tab); setTabPage(1); }}
                      className={cn(
                        "flex items-center gap-2 pb-4 text-[15px] font-bold transition-all border-b-[3px] -mb-[2px]",
                        activeTab === tab
                          ? "text-[#263291] border-[#263291]"
                          : "text-[#888] border-transparent hover:text-[#444]"
                      )}
                    >
                      {tab === "suggested" ? "Suggested Jobs" : tab === "applied" ? "Applied Jobs" : "Saved Jobs"}
                      {count > 0 && (
                        <span className={cn(
                          "text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none min-w-[20px] text-center",
                          activeTab === tab ? "bg-[#263291] text-white" : "bg-[#f0f3ff] text-[#263291]"
                        )}>
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <Link href="/jobs-listing" className="text-[14px] font-bold text-[#263291] hover:underline flex items-center gap-1 pb-4">
                View All <span className="text-[18px] leading-none mt-0.5">›</span>
              </Link>
            </div>

            {/* Suggested tab */}
            {activeTab === "suggested" && (
              jobs.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {jobs.slice((tabPage - 1) * JOBS_PER_PAGE, tabPage * JOBS_PER_PAGE).map((job, idx) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        idx={idx}
                        isSaved={savedJobIds.has(job.id)}
                        onToggleSave={() => handleToggleSave(job.id)}
                        isApplied={appliedJobIds.has(job.id)}
                        onApply={() => handleApply(job.id)}
                      />
                    ))}
                  </div>
                  <TabPagination total={jobs.length} page={tabPage} onPage={setTabPage} />
                </>
              ) : (
                <EmptyState
                  icon={<Briefcase className="w-14 h-14 text-[#ccc]" />}
                  message="No suggested jobs yet."
                  sub="Complete your profile to get personalised recommendations."
                  cta={{ label: "Complete Profile", href: "/candidate/profile" }}
                />
              )
            )}

            {/* Applied tab */}
            {activeTab === "applied" && (
              appliedJobs.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {appliedJobs.slice((tabPage - 1) * JOBS_PER_PAGE, tabPage * JOBS_PER_PAGE).map((job, idx) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        idx={idx}
                        isSaved={savedJobIds.has(job.id)}
                        onToggleSave={() => handleToggleSave(job.id)}
                        isApplied={true}
                        onApply={() => {/* already applied */}}
                        appliedBadge={`${job.status} • ${job.applied_at}`}
                      />
                    ))}
                  </div>
                  <TabPagination total={appliedJobs.length} page={tabPage} onPage={setTabPage} />
                </>
              ) : (
                <EmptyState
                  icon={<FileText className="w-14 h-14 text-[#ccc]" />}
                  message="No applied jobs yet."
                  sub="Browse jobs and click Quick Apply to apply instantly."
                  cta={{ label: "Browse Jobs", href: "/jobs-listing" }}
                />
              )
            )}

            {/* Saved tab */}
            {activeTab === "saved" && (
              savedJobs.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedJobs.slice((tabPage - 1) * JOBS_PER_PAGE, tabPage * JOBS_PER_PAGE).map((job, idx) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        idx={idx}
                        isSaved={true}
                        onToggleSave={() => handleToggleSave(job.id)}
                        isApplied={appliedJobIds.has(job.id)}
                        onApply={() => handleApply(job.id)}
                      />
                    ))}
                  </div>
                  <TabPagination total={savedJobs.length} page={tabPage} onPage={setTabPage} />
                </>
              ) : (
                <EmptyState
                  icon={<Bookmark className="w-14 h-14 text-[#ccc]" />}
                  message="No saved jobs yet."
                  sub="Click the bookmark icon on any job card to save it here."
                  cta={{ label: "Browse Jobs", href: "/jobs-listing" }}
                />
              )
            )}
          </div>

          {/* Top Companies */}
          <div id="top-companies" ref={companiesRef}>
            <h2 className="text-[26px] font-bold text-[#111] mb-8">Top Companies</h2>
            {companies.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
                {companies.slice(0, 5).map((co) => (
                  <Link
                    key={co.id}
                    href={`/jobs-listing?q=${encodeURIComponent(co.company)}`}
                    className="bg-white rounded-[16px] shadow-[0_4px_15px_rgba(0,0,0,0.03)] border border-[#eaeaea] p-6 flex flex-col items-center gap-4 hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] transition-all hover:-translate-y-1.5 group"
                  >
                    <div className="w-[80px] h-[60px] flex items-center justify-center transition-transform group-hover:scale-105">
                      {co.logo ? (
                        <img src={`${API_BASE}${co.logo}`} alt={co.company} className="w-full h-full object-contain" />
                      ) : (
                        <div className="w-[60px] h-[60px] rounded-full bg-gray-50 border border-[#f0f0f0] flex items-center justify-center">
                          <span className="text-[18px] font-bold text-[#666]">{co.company.slice(0, 2).toUpperCase()}</span>
                        </div>
                      )}
                    </div>
                    <div className="w-full text-center mt-2">
                      <p className="text-[15px] font-extrabold text-[#222] line-clamp-2 leading-tight mb-2">{co.company}</p>
                      <span className="text-[13px] text-[#263291] font-bold group-hover:underline">View jobs</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-[15px] text-[#888]">Loading companies…</p>
            )}
          </div>

        </main>
      </div>

      {/* ═══════════════════ FOOTER — full width ═══════════════════ */}
      <Footer />
    </div>
  );
}

function TabPagination({ total, page, onPage }: { total: number; page: number; onPage: (p: number) => void }) {
  const totalPages = Math.max(1, Math.ceil(total / JOBS_PER_PAGE));
  if (totalPages <= 1) return null;
  const startPage = Math.max(1, Math.min(page - 2, totalPages - 4));
  const endPage   = Math.min(totalPages, startPage + 4);
  const pages     = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);
  return (
    <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#f0f0f0]">
      <p className="text-[13px] text-[#888]">
        Showing {(page - 1) * JOBS_PER_PAGE + 1}–{Math.min(page * JOBS_PER_PAGE, total)} of {total}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => onPage(Math.max(1, page - 1))}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#e5e7eb] text-[#555] disabled:opacity-40 hover:bg-[#f5f7ff] hover:border-[#263291] hover:text-[#263291] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {pages.map((pg) => (
          <button
            key={pg}
            type="button"
            onClick={() => onPage(pg)}
            className={cn(
              "w-8 h-8 flex items-center justify-center rounded-lg text-[13px] font-semibold transition-colors",
              pg === page
                ? "bg-[#263291] text-white"
                : "border border-[#e5e7eb] text-[#555] hover:bg-[#f5f7ff] hover:border-[#263291] hover:text-[#263291]"
            )}
          >
            {pg}
          </button>
        ))}
        <button
          type="button"
          disabled={page === totalPages}
          onClick={() => onPage(Math.min(totalPages, page + 1))}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#e5e7eb] text-[#555] disabled:opacity-40 hover:bg-[#f5f7ff] hover:border-[#263291] hover:text-[#263291] transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function EmptyState({
  icon, message, sub, cta,
}: {
  icon: React.ReactNode;
  message: string;
  sub: string;
  cta: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      {icon}
      <p className="text-[14px] font-medium text-[#666]">{message}</p>
      <p className="text-[12px] text-[#aaa]">{sub}</p>
      <Link
        href={cta.href}
        className="mt-2 text-[12px] font-medium text-[#263291] border border-[#263291] px-4 py-1.5 rounded-[5px] hover:bg-[#263291] hover:text-white transition-colors"
      >
        {cta.label}
      </Link>
    </div>
  );
}
