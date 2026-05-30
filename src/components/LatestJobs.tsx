"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { MapPin, Briefcase, IndianRupee, Bookmark, ChevronLeft, ChevronRight } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const HEADER_COLORS = [
  "rgb(244, 229, 255)",
  "rgb(229, 244, 255)",
  "rgb(255, 236, 229)",
  "rgb(216, 246, 203)",
];

interface JobCard {
  id?: number;
  title: string;
  company: string;
  logo: string;
  experience: string;
  salary: string;
  location: string;
  department: string;
  posted: string;
  jobType: string;
}

const STATIC_JOBS: JobCard[] = [
  {
    title: "Engineer – Electrical Maintenance",
    company: "Agile Machineries Pvt Ltd",
    logo: "/images/companies/agile-machineries.jpg",
    experience: "0–2 Years",
    salary: "16,000 – 20,000 Per Month",
    location: "Ahmedabad, Gujarat",
    department: "Maintenance",
    posted: "6 Days Ago",
    jobType: "Full-time",
  },
  {
    title: "Senior Technician – Maintenance",
    company: "Clean Combustion Pvt Ltd.",
    logo: "/images/companies/clean-combustion.png",
    experience: "3–6 Years",
    salary: "Best in Industry",
    location: "Surat, Gujarat",
    department: "Maintenance",
    posted: "3 Days Ago",
    jobType: "Full-time",
  },
  {
    title: "Machine Operator",
    company: "Metal Products",
    logo: "/images/companies/metal-products.png",
    experience: "1–3 Years",
    salary: "10,000 – 15,000 Per Month",
    location: "Mumbai, Maharashtra",
    department: "Production",
    posted: "1 Day Ago",
    jobType: "Full-time",
  },
  {
    title: "Engineer / Executive – Production",
    company: "Parth Equipment Ltd.",
    logo: "/images/companies/parth-equipment.png",
    experience: "2–5 Years",
    salary: "14,000 – 22,000 Per Month",
    location: "Vadodara, Gujarat",
    department: "Production",
    posted: "4 Days Ago",
    jobType: "Full-time",
  },
  {
    title: "Vice President – Sales",
    company: "Globe Star Engineers India Pvt Ltd",
    logo: "/images/companies/globe-star-engineers.jpg",
    experience: "10+ Years",
    salary: "12 L – 15 L Per Year",
    location: "Delhi, India",
    department: "Sales",
    posted: "2 Days Ago",
    jobType: "Full-time",
  },
  {
    title: "Accounts Executive",
    company: "NuGen Machineries Ltd",
    logo: "/images/companies/nugen-machineries.png",
    experience: "2–4 Years",
    salary: "25,000 – 30,000 Per Month",
    location: "Pune, Maharashtra",
    department: "Finance & Accounts",
    posted: "Today",
    jobType: "Full-time",
  },
];

function fmtPosted(dateStr: string): string {
  const parts = dateStr.split("/");
  if (parts.length !== 3) return dateStr;
  const [d, m, y] = parts.map(Number);
  const diff = Math.floor((Date.now() - new Date(y, m - 1, d).getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "1 Day Ago";
  if (diff < 7) return `${diff} Days Ago`;
  if (diff < 14) return "A Week Ago";
  return `${Math.floor(diff / 7)} Weeks Ago`;
}

function JobCardItem({ job, colorIndex, appliedIds, applyingId, setAppliedIds, setApplyingId }: {
  job: JobCard;
  colorIndex: number;
  appliedIds: Set<number>;
  applyingId: number | null;
  setAppliedIds: React.Dispatch<React.SetStateAction<Set<number>>>;
  setApplyingId: React.Dispatch<React.SetStateAction<number | null>>;
}) {
  const headerBg = HEADER_COLORS[colorIndex % HEADER_COLORS.length];

  return (
    <div
      className="rounded-[10px] overflow-hidden flex flex-col"
      style={{ border: "2px solid #dddddd", background: "#ffffff" }}
    >
      <div className="relative px-4 pt-3 pb-10" style={{ backgroundColor: headerBg }}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <button type="button" className="text-[#999999] hover:text-[#263291] transition-colors" aria-label="Bookmark">
              <Bookmark className="w-4 h-4" />
            </button>
            <span className="text-[12px] text-[#666666]">Posted {job.posted}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[11px] font-medium px-2 py-[2px] rounded-full text-white" style={{ backgroundColor: "#263291" }}>
              {job.jobType}
            </span>
            <span className="text-[11px] font-medium px-2 py-[2px] rounded-full text-white" style={{ backgroundColor: "#263291" }}>
              Onsite
            </span>
          </div>
        </div>
        <div
          className="absolute bottom-0 left-4 translate-y-1/2 w-[56px] h-[56px] rounded-full bg-white flex items-center justify-center overflow-hidden"
          style={{ border: "2px solid #dddddd", boxShadow: "0 2px 8px rgba(38,50,145,0.12)" }}
        >
          {job.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={job.logo}
              alt={job.company}
              className="object-contain w-full h-full"
              onError={(e) => {
                const t = e.currentTarget as HTMLImageElement;
                t.style.display = "none";
                const p = t.parentElement;
                if (p) p.innerHTML = `<span style="font-size:16px;font-weight:700;color:#263291">${job.company.charAt(0)}</span>`;
              }}
            />
          ) : (
            <span style={{ fontSize: "16px", fontWeight: 700, color: "#263291" }}>{job.company.charAt(0)}</span>
          )}
        </div>
      </div>

      <div className="pt-8 px-4 pb-4 flex flex-col flex-1 gap-2">
        <h3 className="text-[15px] font-semibold leading-tight" style={{ color: "#111111" }}>
          {job.title}
        </h3>
        <p className="text-[13px]" style={{ color: "#666666" }}>{job.company}</p>

        <div className="flex flex-col gap-[6px] mt-1">
          {job.experience && (
            <div className="flex items-center gap-2 text-[13px]" style={{ color: "#555555" }}>
              <Briefcase className="w-3.5 h-3.5 flex-shrink-0 text-[#263291]" />
              <span>{job.experience}</span>
            </div>
          )}
          {job.salary && (
            <div className="flex items-center gap-2 text-[13px]" style={{ color: "#555555" }}>
              <IndianRupee className="w-3.5 h-3.5 flex-shrink-0 text-[#263291]" />
              <span>{job.salary}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-[13px]" style={{ color: "#555555" }}>
            <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-[#263291]" />
            <span>{job.location}</span>
          </div>
        </div>

        <div className="mt-auto pt-3">
          <ApplyButton job={job} appliedIds={appliedIds} applyingId={applyingId} setAppliedIds={setAppliedIds} setApplyingId={setApplyingId} />
        </div>
      </div>
    </div>
  );
}

function ApplyButton({
  job, appliedIds, applyingId, setAppliedIds, setApplyingId,
}: {
  job: JobCard;
  appliedIds: Set<number>;
  applyingId: number | null;
  setAppliedIds: React.Dispatch<React.SetStateAction<Set<number>>>;
  setApplyingId: React.Dispatch<React.SetStateAction<number | null>>;
}) {
  const rawJobId = job.id;
  if (!rawJobId) {
    return (
      <Link
        href="/jobs-listing"
        className="block w-full text-center text-[13px] font-semibold py-2 rounded-[5px] border transition-colors hover:bg-[#263291] hover:text-white hover:border-[#263291]"
        style={{ borderColor: "#dddddd", color: "#263291" }}
      >
        Quick Apply
      </Link>
    );
  }

  const jobId: number = rawJobId;
  const isApplied = appliedIds.has(jobId);
  const isApplying = applyingId === jobId;

  async function handleApply() {
    const token = typeof window !== "undefined" ? localStorage.getItem("tw_token") : null;
    const userType = typeof window !== "undefined" ? localStorage.getItem("tw_user_type") : null;
    if (!token || userType !== "candidate") {
      window.location.href = `/jobs-listing`;
      return;
    }
    setApplyingId(jobId);
    try {
      const res = await fetch(`${API_BASE}/api/candidate/jobs/${jobId}/apply`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setAppliedIds((p) => new Set([...p, jobId]));
    } catch { /* offline */ }
    finally { setApplyingId(null); }
  }

  if (isApplied) {
    return (
      <div className="w-full text-center text-[13px] font-semibold py-2 rounded-[5px] bg-green-50 text-green-600 border border-green-200">
        Applied ✓
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={isApplying}
      onClick={handleApply}
      className="w-full text-[13px] font-semibold py-2 rounded-[5px] border transition-colors hover:bg-[#263291] hover:text-white hover:border-[#263291] disabled:opacity-60"
      style={{ borderColor: "#dddddd", color: "#263291" }}
    >
      {isApplying ? "Applying…" : "Quick Apply"}
    </button>
  );
}

export function LatestJobs() {
  const [selectedDept, setSelectedDept] = useState("All");
  const [slide, setSlide] = useState(0);
  const [dynamicJobs, setDynamicJobs] = useState<JobCard[] | null>(null);
  const [appliedIds, setAppliedIds] = useState<Set<number>>(new Set());
  const [applyingId, setApplyingId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/api/jobs?per_page=12&sort=newest`);
        if (!res.ok) return;
        const data = await res.json();
        if (!data.jobs?.length) return;
        setDynamicJobs(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          data.jobs.map((j: any) => ({
            id: j.id,
            title: j.title,
            company: j.company_name,
            logo: j.company_logo ? `${API_BASE}${j.company_logo}` : "",
            experience: j.experience || "",
            salary:
              j.salary_min || j.salary_max
                ? `${j.salary_min}${j.salary_max ? ` – ${j.salary_max}` : ""} ${j.salary_type === "Monthly" ? "Per Month" : "Per Year"}`
                : "Best in Industry",
            location: j.location,
            department: j.category || "General",
            posted: fmtPosted(j.created_at),
            jobType: j.job_type || "Full-time",
          }))
        );
      } catch {
        /* keep static */
      }
    }
    load();
  }, []);

  // Reset slide when dept or data source changes
  useEffect(() => { setSlide(0); }, [selectedDept, dynamicJobs]);
  // Reset selected dept when data source changes (avoid stale filter)
  useEffect(() => { setSelectedDept("All"); }, [dynamicJobs]);

  const allJobs = dynamicJobs ?? STATIC_JOBS;

  // Build department tabs from the loaded jobs (dynamic) or a curated fallback list
  const tabDepts = useMemo(() => {
    if (!dynamicJobs?.length) {
      return ["All", "Production", "Maintenance", "Sales", "Quality", "Finance & Accounts", "Design", "Engineering"];
    }
    const cats = Array.from(new Set(dynamicJobs.map((j) => j.department).filter((d) => d && d !== "General")));
    return ["All", ...cats];
  }, [dynamicJobs]);

  const filtered = selectedDept === "All" ? allJobs : allJobs.filter((j) => j.department === selectedDept);
  const showJobs = filtered.length > 0 ? filtered : allJobs;

  const CARDS_PER_SLIDE = 3;
  const totalSlides = Math.max(1, Math.ceil(showJobs.length / CARDS_PER_SLIDE));
  const safeSlide = Math.min(slide, totalSlides - 1);
  const visibleJobs = showJobs.slice(safeSlide * CARDS_PER_SLIDE, safeSlide * CARDS_PER_SLIDE + CARDS_PER_SLIDE);

  return (
    <section className="latest-jobs-section" style={{ padding: "40px 0" }}>
      <div className="max-w-[1260px] mx-auto px-3">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <h2 className="text-[36px] font-normal" style={{ color: "#111111" }}>
            Latest Jobs
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-[13px]" style={{ color: "#666666" }}>Popular Departments</span>
            <Link
              href="/jobs-listing"
              className="text-[13px] font-medium text-[#263291] hover:underline"
            >
              View All →
            </Link>
          </div>
        </div>

        {/* Department tabs */}
        <div
          className="flex flex-row gap-2 mb-6 pb-2"
          style={{ overflowX: "auto", scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {tabDepts.map((dept) => {
            const isActive = selectedDept === dept;
            return (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={cn(
                  "flex-shrink-0 text-[13px] px-4 py-[6px] rounded-[20px] whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-[#263291] text-white border border-[#263291]"
                    : "bg-transparent text-[#666666] border border-[#dddddd] hover:border-[#263291] hover:text-[#263291]"
                )}
              >
                {dept}
              </button>
            );
          })}
        </div>

        {/* Jobs grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-h-[280px]">
          {visibleJobs.map((job, idx) => (
            <JobCardItem
              key={`${job.title}-${safeSlide}-${idx}`}
              job={job}
              colorIndex={safeSlide * CARDS_PER_SLIDE + idx}
              appliedIds={appliedIds}
              applyingId={applyingId}
              setAppliedIds={setAppliedIds}
              setApplyingId={setApplyingId}
            />
          ))}
        </div>

        {/* Carousel nav */}
        {totalSlides > 1 && (
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              type="button"
              onClick={() => setSlide((s) => Math.max(0, s - 1))}
              disabled={safeSlide === 0}
              className="w-9 h-9 rounded-full border border-[#dddddd] flex items-center justify-center text-[#555555] hover:border-[#263291] hover:text-[#263291] disabled:opacity-30 transition-colors"
              aria-label="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: totalSlides }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSlide(i)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    i === safeSlide
                      ? "w-6 bg-[#263291]"
                      : "w-2 bg-[#dddddd] hover:bg-[#b0b8d4]"
                  )}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSlide((s) => Math.min(totalSlides - 1, s + 1))}
              disabled={safeSlide === totalSlides - 1}
              className="w-9 h-9 rounded-full border border-[#dddddd] flex items-center justify-center text-[#555555] hover:border-[#263291] hover:text-[#263291] disabled:opacity-30 transition-colors"
              aria-label="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
