"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Briefcase,
  Users,
  XCircle,
  Heart,
  Bookmark,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Calendar,
  Video,
  Phone,
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ─── Types ────────────────────────────────────────────────────────────────

interface Stats {
  job_posted: number;
  applicant: number;
  job_closed: number;
  favourite_candidate: number;
  upcoming_interviews?: number;
}

interface UpcomingInterview {
  id: number;
  candidate_name: string;
  job_title: string;
  scheduled_date: string;  // yyyy-mm-dd
  scheduled_time: string;
  interview_type: string;
  application_id: number;
}

interface Job {
  id: number;
  title: string;
  location: string;
  job_type: string;
  status: string;
  vacancies: number;
  created_at: string;
  applications: number;
}

interface Candidate {
  id: number;
  name: string;
  phone_masked: string;
}

// ─── Stat Card ────────────────────────────────────────────────────────────

const STAT_CARDS = [
  {
    key: "job_posted" as keyof Stats,
    label: "Job Posted",
    icon: Briefcase,
    bgColor: "#ede9fe",
    iconColor: "#7c3aed",
  },
  {
    key: "applicant" as keyof Stats,
    label: "Applicant",
    icon: Users,
    bgColor: "#cffafe",
    iconColor: "#0e7490",
  },
  {
    key: "job_closed" as keyof Stats,
    label: "Job Closed",
    icon: XCircle,
    bgColor: "#ffedd5",
    iconColor: "#ea580c",
  },
  {
    key: "favourite_candidate" as keyof Stats,
    label: "Favourite Candidate",
    icon: Heart,
    bgColor: "#dcfce7",
    iconColor: "#16a34a",
  },
  {
    key: "upcoming_interviews" as keyof Stats,
    label: "Upcoming Interview",
    icon: Calendar,
    bgColor: "#e0f2fe",
    iconColor: "#0284c7",
  },
];

function StatCard({
  label,
  value,
  icon: Icon,
  bgColor,
  iconColor,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  bgColor: string;
  iconColor: string;
}) {
  return (
    <div className="bg-white rounded-xl p-5 flex items-center justify-between shadow-sm border border-[#f0f0f0]">
      <div>
        <p className="text-[13px] text-[#888] mb-1">{label}</p>
        <p className="text-[28px] font-bold text-[#1a1a1a] leading-none">{value}</p>
      </div>
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
        style={{ background: bgColor }}
      >
        <Icon className="w-6 h-6" style={{ color: iconColor }} />
      </div>
    </div>
  );
}

// ─── Mini Calendar ────────────────────────────────────────────────────────

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

function MiniCalendar() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  function prev() {
    setViewDate(new Date(year, month - 1, 1));
  }
  function next() {
    setViewDate(new Date(year, month + 1, 1));
  }

  const isToday = (d: number) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-[#f0f0f0]">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={prev} className="p-1 hover:bg-[#f3f4f6] rounded cursor-pointer">
          <ChevronLeft className="w-4 h-4 text-[#666]" />
        </button>
        <span className="text-[13px] font-semibold text-[#333]">
          {MONTHS[month]} {year}
        </span>
        <button onClick={next} className="p-1 hover:bg-[#f3f4f6] rounded cursor-pointer">
          <ChevronRight className="w-4 h-4 text-[#666]" />
        </button>
      </div>

      {/* Days header */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map((d, i) => (
          <div key={i} className="text-center text-[11px] font-medium text-[#999] py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7">
        {cells.map((d, i) => (
          <div key={i} className="flex items-center justify-center py-1">
            {d !== null && (
              <span
                className={cn(
                  "w-7 h-7 flex items-center justify-center rounded-full text-[12px]",
                  isToday(d)
                    ? "bg-[#263291] text-white font-semibold"
                    : "text-[#444] hover:bg-[#f3f4f6] cursor-pointer"
                )}
              >
                {d}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Candidate Card ────────────────────────────────────────────────────────

function CandidateCard({ candidate }: { candidate: Candidate }) {
  const initials = candidate.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-[#f0f0f0] relative">
      <button className="absolute top-3 right-3 text-[#ccc] hover:text-[#263291] transition-colors cursor-pointer">
        <Bookmark className="w-4 h-4" />
      </button>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-[#e9ecf5] flex items-center justify-center shrink-0">
          <span className="text-[13px] font-semibold text-[#263291]">{initials}</span>
        </div>
        <div>
          <p className="text-[13px] font-semibold text-[#1a1a1a] leading-tight">{candidate.name}</p>
          <p className="text-[11px] text-[#999]">Not Specified</p>
        </div>
      </div>
      <div className="flex items-center gap-1 text-[11px] text-[#888]">
        <MapPin className="w-3 h-3" />
        <span>Location Not Disclosed</span>
      </div>
    </div>
  );
}

// ─── Recent Job Card ───────────────────────────────────────────────────────

const STATUS_BADGE: Record<string, { bg: string; text: string }> = {
  Draft: { bg: "#fff7ed", text: "#ea580c" },
  Active: { bg: "#f0fdf4", text: "#16a34a" },
  Closed: { bg: "#fef2f2", text: "#dc2626" },
  Paused: { bg: "#f0f9ff", text: "#0284c7" },
  Archived: { bg: "#f9fafb", text: "#6b7280" },
};

function RecentJobCard({ job }: { job: Job }) {
  const badge = STATUS_BADGE[job.status] ?? STATUS_BADGE.Draft;
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-[#f0f0f0] min-w-[220px]">
      <div className="flex items-start justify-between mb-2">
        <div className="w-10 h-10 rounded-lg bg-[#e9ecf5] flex items-center justify-center shrink-0">
          <Briefcase className="w-5 h-5 text-[#263291]" />
        </div>
        <span
          className="text-[11px] font-medium px-2 py-0.5 rounded border"
          style={{ background: badge.bg, color: badge.text, borderColor: badge.text + "40" }}
        >
          {job.status}
        </span>
      </div>
      <p className="text-[13px] font-semibold text-[#1a1a1a] leading-tight mb-1">{job.title}</p>
      <p className="text-[11px] text-[#888] mb-2">Created {job.created_at}</p>
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] text-[#888]">
          <Clock className="w-3 h-3" /> {job.job_type}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-[#888]">
          <MapPin className="w-3 h-3" /> {job.location}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-[#888]">
          <Globe className="w-3 h-3" /> {job.applications} applications
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard Page ────────────────────────────────────────────────────────

function formatInterviewDate(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${parseInt(day, 10)} ${months[parseInt(month, 10) - 1]} ${year}`;
}

function InterviewTypeBadge({ type }: { type: string }) {
  if (type === "Video Call") {
    return (
      <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
        <Video className="w-3 h-3" /> Video
      </span>
    );
  }
  if (type === "Phone") {
    return (
      <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-700">
        <Phone className="w-3 h-3" /> Phone
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
      <Calendar className="w-3 h-3" /> In-Person
    </span>
  );
}

export default function EmployerDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [upcomingInterviews, setUpcomingInterviews] = useState<UpcomingInterview[]>([]);
  const [interviewsLoading, setInterviewsLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [statsRes, jobsRes, candidatesRes] = await Promise.all([
        fetch(`${API_BASE}/api/employer/stats`, { headers }),
        fetch(`${API_BASE}/api/employer/jobs`, { headers }),
        fetch(`${API_BASE}/api/employer/candidates`, { headers }),
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (jobsRes.ok) setJobs(await jobsRes.json());
      if (candidatesRes.ok) setCandidates(await candidatesRes.json());
    } catch {
      // silently fail — backend may not be running
    } finally {
      setLoading(false);
    }

    // Fetch upcoming interviews separately
    try {
      const res = await fetch(`${API_BASE}/api/employer/upcoming-interviews`, { headers });
      if (res.ok) {
        const data = (await res.json()) as UpcomingInterview[];
        setUpcomingInterviews(data);
      }
    } catch {
      // silently fail
    } finally {
      setInterviewsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const recentJobs = jobs.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        {STAT_CARDS.map(({ key, label, icon, bgColor, iconColor }) => (
          <StatCard
            key={key}
            label={label}
            value={loading ? 0 : (stats?.[key] ?? 0)}
            icon={icon}
            bgColor={bgColor}
            iconColor={iconColor}
          />
        ))}
      </div>

      {/* Main + right panel */}
      <div className="flex gap-6">
        {/* Left (main) */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Suggested Candidates */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-semibold text-[#1a1a1a]">Suggested Candidates</h2>
              <Link href="#" className="text-[13px] text-[#263291] hover:underline">
                View More &rsaquo;
              </Link>
            </div>
            {candidates.length === 0 && !loading ? (
              <p className="text-[13px] text-[#999]">No candidates available.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {candidates.slice(0, 3).map((c) => (
                  <CandidateCard key={c.id} candidate={c} />
                ))}
              </div>
            )}
          </div>

          {/* Recent Jobs */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-semibold text-[#1a1a1a]">Recent Jobs Created</h2>
              <div className="flex gap-1">
                <button className="p-1 hover:bg-white rounded border border-[#e5e7eb] cursor-pointer">
                  <ChevronLeft className="w-4 h-4 text-[#666]" />
                </button>
                <button className="p-1 hover:bg-white rounded border border-[#e5e7eb] cursor-pointer">
                  <ChevronRight className="w-4 h-4 text-[#666]" />
                </button>
              </div>
            </div>
            {recentJobs.length === 0 && !loading ? (
              <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-[#f0f0f0]">
                <Briefcase className="w-10 h-10 text-[#ddd] mx-auto mb-2" />
                <p className="text-[13px] text-[#999]">No jobs posted yet.</p>
                <Link
                  href="/employer/all-jobs"
                  className="inline-block mt-3 text-[13px] text-[#263291] font-medium hover:underline"
                >
                  Post your first job &rarr;
                </Link>
              </div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-1">
                {recentJobs.map((j) => (
                  <RecentJobCard key={j.id} job={j} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right panel */}
        <div className="w-[280px] shrink-0 space-y-4">
          <MiniCalendar />

          {/* Scheduled Interviews */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#f0f0f0]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-semibold text-[#1a1a1a]">Upcoming Interviews</h3>
              <Link href="/employer/applicants" className="text-[12px] text-[#263291] hover:underline font-medium">
                View All
              </Link>
            </div>
            {interviewsLoading ? (
              <div className="flex justify-center py-4">
                <div className="w-5 h-5 border-2 border-[#263291] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : upcomingInterviews.length === 0 ? (
              <div className="flex flex-col items-center py-4">
                <svg
                  width="80"
                  height="80"
                  viewBox="0 0 80 80"
                  fill="none"
                  className="mb-3"
                >
                  <circle cx="40" cy="40" r="38" fill="#f0f3ff" />
                  <rect x="20" y="28" width="40" height="32" rx="4" fill="#e0e5f7" />
                  <rect x="20" y="28" width="40" height="10" rx="4" fill="#263291" />
                  <circle cx="29" cy="24" r="3" fill="#263291" />
                  <circle cx="51" cy="24" r="3" fill="#263291" />
                  <path d="M30 48h20M30 54h12" stroke="#a0a8cc" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="text-[12px] text-[#999] text-center">No interviews scheduled</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingInterviews.slice(0, 5).map((interview) => (
                  <div
                    key={interview.id}
                    className="flex flex-col gap-1 p-3 rounded-lg border border-[#f0f0f0] bg-[#fafafa] hover:bg-[#f0f3ff] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-[#1a1a1a] leading-tight truncate">
                        {interview.candidate_name}
                      </p>
                      <InterviewTypeBadge type={interview.interview_type} />
                    </div>
                    <p className="text-[11px] text-[#666] truncate">{interview.job_title}</p>
                    <div className="flex items-center gap-1 text-[11px] text-[#888]">
                      <Calendar className="w-3 h-3 shrink-0" />
                      <span>{formatInterviewDate(interview.scheduled_date)}</span>
                      {interview.scheduled_time && (
                        <span className="ml-1">at {interview.scheduled_time}</span>
                      )}
                    </div>
                  </div>
                ))}
                {upcomingInterviews.length > 5 && (
                  <Link
                    href="/employer/applicants"
                    className="block text-center text-[12px] text-[#263291] font-medium hover:underline pt-1"
                  >
                    +{upcomingInterviews.length - 5} more interviews →
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
