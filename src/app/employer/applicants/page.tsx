"use client";

import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Briefcase,
  Calendar,
  Search,
  Users,
  X,
  Download,
  Mail,
  Phone,
  MapPin,
  Lock,
  CheckCircle,
  AlertCircle,
  UserCheck,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

function fmtBadge(n: number): string {
  if (n >= 1000) return "999+";
  if (n >= 100) return "99+";
  return String(n);
}

// ─── Types ────────────────────────────────────────────────────────────────

interface CandidateDetail {
  id: number;
  name: string;
  email: string;
  phone: string;
  gender: string;
  current_designation: string;
  current_location: string;
  experience_type: string;
  total_experience: string;
  skills: string;
  education_level: string;
  degree: string;
  field_of_study: string;
  resume_url: string;
  profile_completion: number;
}

interface Applicant {
  application_id: number;
  job_id: number;
  job_title: string;
  applied_at: string;
  status: string;
  is_onboarded: boolean;
  candidate: CandidateDetail;
}

interface OnboardedCandidate {
  onboarding_id: number;
  candidate_id: number;
  name: string;
  email: string;
  phone: string;
  gender: string;
  current_designation: string;
  current_location: string;
  experience_type: string;
  total_experience: string;
  skills: string;
  education_level: string;
  resume_url: string;
  notes: string;
  onboarded_at: string;
  job_application_id: number | null;
}

interface ResumeCandidate {
  id: number;
  name: string;
  experience_type: string;
  total_experience: string;
  skills_preview: string;
  profile_method: string;
  is_unlocked: boolean;
  email: string | null;
  phone: string | null;
  gender: string | null;
  current_designation: string | null;
  current_location: string | null;
  education_level: string | null;
  degree: string | null;
  resume_url: string | null;
  profile_completion: number | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const AVATAR_COLORS = [
  "#263291", "#0891b2", "#7c3aed", "#059669", "#dc2626",
  "#d97706", "#0284c7", "#9333ea", "#16a34a", "#c2410c",
];

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// ─── Status Badge Helper ──────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  let cls = "text-[11px] font-medium px-2.5 py-1 rounded-full shrink-0 ";
  switch (status) {
    case "Shortlisted":
      cls += "bg-green-100 text-green-700";
      break;
    case "Rejected":
      cls += "bg-red-100 text-red-600";
      break;
    case "Paused":
      cls += "bg-yellow-100 text-yellow-700";
      break;
    case "Interview Scheduled":
      cls += "bg-blue-100 text-blue-700";
      break;
    default: // Applied
      cls += "bg-gray-100 text-gray-600";
  }
  return <span className={cls}>{status}</span>;
}

// ─── Profile Drawer ────────────────────────────────────────────────────────

interface DrawerCandidate {
  id: number;
  name: string;
  email: string;
  phone: string;
  gender: string;
  current_designation: string;
  current_location: string;
  experience_type: string;
  total_experience: string;
  skills: string;
  education_level: string;
  degree: string;
  field_of_study: string;
  resume_url: string;
  profile_completion: number;
  job_title?: string;
  applied_at?: string;
}

function ProfileDrawer({
  candidate,
  onClose,
}: {
  candidate: DrawerCandidate;
  onClose: () => void;
}) {
  const initials = getInitials(candidate.name);
  const avatarColor = getAvatarColor(candidate.name);
  const skillTags = candidate.skills
    ? candidate.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  // close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/40 z-40 transition-opacity"
        onClick={onClose}
      />
      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-[420px] max-w-full bg-white z-50 shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-start gap-4 p-6 border-b border-[#f0f0f0]" style={{ background: "#f8f9ff" }}>
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-[20px]"
            style={{ background: avatarColor }}
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[17px] font-bold text-[#1a1a1a] leading-tight">{candidate.name}</h2>
            {candidate.current_designation && (
              <p className="text-[13px] text-[#555] mt-0.5">{candidate.current_designation}</p>
            )}
            <div className="flex flex-wrap gap-2 mt-2">
              {candidate.current_location && (
                <span className="flex items-center gap-1 text-[11px] text-[#777]">
                  <MapPin className="w-3 h-3" /> {candidate.current_location}
                </span>
              )}
              {(candidate.total_experience || candidate.experience_type) && (
                <span className="text-[11px] text-[#777]">
                  {candidate.total_experience || candidate.experience_type}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#f0f0f0] rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5 text-[#888]" />
          </button>
        </div>

        <div className="flex-1 p-6 space-y-5">
          {/* Applied for chip */}
          {candidate.job_title && (
            <div className="flex items-center gap-2 bg-[#f0f3ff] border border-[#c7d0f0] rounded-lg px-3 py-2">
              <Briefcase className="w-4 h-4 text-[#263291] shrink-0" />
              <span className="text-[13px] text-[#263291] font-medium">Applied for: {candidate.job_title}</span>
              {candidate.applied_at && (
                <span className="ml-auto text-[11px] text-[#888]">{candidate.applied_at}</span>
              )}
            </div>
          )}

          {/* Profile completion */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[12px] text-[#888]">Profile Completion</span>
              <span className="text-[12px] font-semibold text-[#263291]">{candidate.profile_completion}%</span>
            </div>
            <div className="h-1.5 bg-[#e9ecf5] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${candidate.profile_completion}%`, background: "#263291" }}
              />
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-[12px] font-semibold text-[#888] uppercase tracking-wide mb-2">Contact</h3>
            <div className="space-y-2">
              {candidate.email && (
                <a
                  href={`mailto:${candidate.email}`}
                  className="flex items-center gap-2.5 text-[13px] text-[#263291] hover:underline"
                >
                  <Mail className="w-4 h-4 text-[#888] shrink-0" />
                  {candidate.email}
                </a>
              )}
              {candidate.phone && (
                <div className="flex items-center gap-2.5 text-[13px] text-[#444]">
                  <Phone className="w-4 h-4 text-[#888] shrink-0" />
                  {candidate.phone}
                </div>
              )}
              {candidate.gender && (
                <div className="flex items-center gap-2.5 text-[13px] text-[#444]">
                  <Users className="w-4 h-4 text-[#888] shrink-0" />
                  {candidate.gender}
                </div>
              )}
            </div>
          </div>

          {/* Skills */}
          {skillTags.length > 0 && (
            <div>
              <h3 className="text-[12px] font-semibold text-[#888] uppercase tracking-wide mb-2">Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {skillTags.map((s, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2.5 py-1 rounded-full border border-[#c7d0f0] bg-[#f0f3ff] text-[#263291] font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {(candidate.education_level || candidate.degree) && (
            <div>
              <h3 className="text-[12px] font-semibold text-[#888] uppercase tracking-wide mb-2">Education</h3>
              <div className="bg-[#fafafa] border border-[#f0f0f0] rounded-lg p-3">
                {candidate.education_level && (
                  <p className="text-[12px] text-[#888]">{candidate.education_level}</p>
                )}
                {candidate.degree && (
                  <p className="text-[13px] font-semibold text-[#1a1a1a] mt-0.5">{candidate.degree}</p>
                )}
                {candidate.field_of_study && (
                  <p className="text-[12px] text-[#666] mt-0.5">{candidate.field_of_study}</p>
                )}
              </div>
            </div>
          )}

          {/* Resume */}
          {candidate.resume_url && (
            <div>
              <h3 className="text-[12px] font-semibold text-[#888] uppercase tracking-wide mb-2">Resume</h3>
              <a
                href={`${API_BASE}${candidate.resume_url}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#263291] text-white text-[13px] font-semibold px-4 py-2 rounded-lg hover:bg-[#1e2878] transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Resume
              </a>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Schedule Interview Modal ──────────────────────────────────────────────

function ScheduleInterviewModal({
  applicant,
  credits,
  onClose,
  onSuccess,
}: {
  applicant: Applicant;
  credits: number | null;
  onClose: () => void;
  onSuccess: (creditsRemaining: number) => void;
}) {
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [interviewType, setInterviewType] = useState("In-Person");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const insufficientCredits = credits !== null && credits < 100;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!scheduledDate) { setError("Please select a date."); return; }
    setError("");
    setSubmitting(true);
    try {
      const token = localStorage.getItem("tw_token");
      const res = await fetch(
        `${API_BASE}/api/employer/applications/${applicant.application_id}/schedule-interview`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            scheduled_date: scheduledDate,
            scheduled_time: scheduledTime,
            interview_type: interviewType,
            notes,
          }),
        }
      );
      const data = await res.json() as { message?: string; interview_id?: number; credits_remaining?: number; detail?: string };
      if (!res.ok) {
        setError(data.detail ?? "Failed to schedule interview.");
        return;
      }
      onSuccess(data.credits_remaining ?? 0);
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-[100]" onClick={onClose} />
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl z-[101] w-[480px] max-w-[calc(100vw-32px)] p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[17px] font-bold text-[#1a1a1a]">Schedule Interview</h2>
          <button onClick={onClose} className="p-1 text-[#888] hover:text-[#333] transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[13px] text-[#555] mb-4">
          Scheduling an interview for <strong>{applicant.candidate.name}</strong> &mdash; {applicant.job_title}.
        </p>

        {/* Credit info */}
        <div className="bg-[#f0f3ff] border border-[#c7d0f0] rounded-lg px-4 py-2.5 mb-4">
          <p className="text-[13px] text-[#263291]">
            <strong>100 credits</strong> will be deducted from your balance.
            {credits !== null && (
              <span className="ml-2">Current balance: <strong>{credits.toLocaleString("en-IN")}</strong></span>
            )}
          </p>
          {insufficientCredits && (
            <p className="text-[12px] text-[#dc2626] mt-1">
              Insufficient credits.{" "}
              <Link href="/pricing" className="underline font-semibold">Buy more credits</Link>
            </p>
          )}
        </div>

        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 mb-4">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-[12px] text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-[#555] mb-1.5">Date *</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
                min={new Date().toISOString().split("T")[0]}
                className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#555] mb-1.5">Time</label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#555] mb-1.5">Interview Type</label>
            <select
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white"
            >
              <option value="In-Person">In-Person</option>
              <option value="Video Call">Video Call</option>
              <option value="Phone">Phone</option>
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#555] mb-1.5">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Any additional notes for the candidate..."
              className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white resize-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting || insufficientCredits}
              className="flex-1 flex items-center justify-center gap-2 bg-[#263291] hover:bg-[#1e2878] text-white text-[13px] font-semibold py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Scheduling…</>
              ) : (
                <><Calendar className="w-4 h-4" /> Schedule Interview</>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 text-[13px] font-semibold text-[#555] bg-[#f9fafb] border border-[#e5e7eb] hover:bg-[#f3f4f6] py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// ─── Onboard Modal ─────────────────────────────────────────────────────────

function OnboardModal({
  applicant,
  onClose,
  onSuccess,
}: {
  applicant: Applicant;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setError("");
    setSubmitting(true);
    try {
      const token = localStorage.getItem("tw_token");
      const res = await fetch(
        `${API_BASE}/api/employer/applications/${applicant.application_id}/onboard`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ notes }),
        }
      );
      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        const d = await res.json() as { detail?: string };
        setError(d.detail ?? "Failed to onboard candidate.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-[100]" onClick={onClose} />
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl z-[101] w-[440px] max-w-[calc(100vw-32px)] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[17px] font-bold text-[#1a1a1a]">Onboard Candidate</h2>
          <button onClick={onClose} className="p-1 text-[#888] hover:text-[#333] transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-[13px] text-[#555] mb-4">
          You are onboarding <strong>{applicant.candidate.name}</strong> for <strong>{applicant.job_title}</strong>.
        </p>
        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 mb-4">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-[12px] text-red-600">{error}</p>
          </div>
        )}
        <div className="mb-4">
          <label className="block text-[12px] font-medium text-[#555] mb-1.5">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Any onboarding notes…"
            className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white resize-none"
          />
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="flex-1 flex items-center justify-center gap-2 bg-[#0891b2] hover:bg-[#0e7490] text-white text-[13px] font-semibold py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Onboarding…</>
            ) : (
              <><UserCheck className="w-4 h-4" /> Confirm Onboard</>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 text-[13px] font-semibold text-[#555] bg-[#f9fafb] border border-[#e5e7eb] hover:bg-[#f3f4f6] py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Applied Candidates Tab ────────────────────────────────────────────────

function AppliedCandidatesTab({
  applicants,
  loading,
  onSearchInResume,
  onStatusChange,
  onScheduleInterview,
  onOnboardSuccess,
  initialSearch = "",
}: {
  applicants: Applicant[];
  loading: boolean;
  onSearchInResume: (q: string) => void;
  onStatusChange: (applicationId: number, status: string) => Promise<{ success: boolean; error?: string }>;
  onScheduleInterview: (applicant: Applicant) => void;
  onOnboardSuccess: (applicationId: number) => void;
  initialSearch?: string;
}) {
  const [search, setSearch] = useState(initialSearch ?? "");
  const [drawerCandidate, setDrawerCandidate] = useState<DrawerCandidate | null>(null);
  const [localApplicants, setLocalApplicants] = useState<Applicant[]>(applicants);
  const [rowLoading, setRowLoading] = useState<Record<number, boolean>>({});
  const [rowError, setRowError] = useState<Record<number, string>>({});
  const [onboardApplicant, setOnboardApplicant] = useState<Applicant | null>(null);

  // Sync search when URL param changes (handles TopBar search navigation)
  useEffect(() => {
    if (initialSearch !== undefined) setSearch(initialSearch);
  }, [initialSearch]);

  // Sync local when parent prop changes
  useEffect(() => {
    setLocalApplicants(applicants);
  }, [applicants]);

  // Exclude onboarded candidates — they appear in the Onboarded tab instead
  const nonOnboarded = localApplicants.filter(
    (a) => a.status !== "Onboarded" && !a.is_onboarded
  );

  const filtered = nonOnboarded.filter((a) => {
    const q = search.toLowerCase();
    return (
      a.candidate.name.toLowerCase().includes(q) ||
      a.job_title.toLowerCase().includes(q)
    );
  });

  const totalJobs = new Set(nonOnboarded.map((a) => a.job_id)).size;

  // Count unique candidates who are onboarded (not application rows)
  const onboardedCandidateIds = new Set(
    localApplicants
      .filter((a) => a.status === "Onboarded" || a.is_onboarded)
      .map((a) => a.candidate.id)
  );
  const onboardedCount = onboardedCandidateIds.size;

  function openProfile(a: Applicant) {
    setDrawerCandidate({
      ...a.candidate,
      job_title: a.job_title,
      applied_at: a.applied_at,
    });
  }

  async function handleStatusClick(applicationId: number, newStatus: string) {
    setRowLoading((prev) => ({ ...prev, [applicationId]: true }));
    setRowError((prev) => ({ ...prev, [applicationId]: "" }));
    const result = await onStatusChange(applicationId, newStatus);
    setRowLoading((prev) => ({ ...prev, [applicationId]: false }));
    if (result.success) {
      setLocalApplicants((prev) =>
        prev.map((a) => a.application_id === applicationId ? { ...a, status: newStatus } : a)
      );
    } else {
      setRowError((prev) => ({ ...prev, [applicationId]: result.error ?? "Failed to update status." }));
    }
  }

  return (
    <>
      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 mb-5">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-[#f0f0f0] flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#e0e5f7] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-[#263291]" />
          </div>
          <div>
            <p className="text-[12px] text-[#888]">Total Applicants</p>
            <p className="text-[22px] font-bold text-[#1a1a1a] leading-none">{nonOnboarded.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-[#f0f0f0] flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#fef3c7] flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5 text-[#d97706]" />
          </div>
          <div>
            <p className="text-[12px] text-[#888]">Jobs with Applications</p>
            <p className="text-[22px] font-bold text-[#1a1a1a] leading-none">{totalJobs}</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#aaa]" />
        <input
          type="text"
          placeholder="Search by candidate name or job title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#e5e7eb] rounded-xl text-[13px] outline-none focus:border-[#263291] transition-colors"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#aaa] hover:text-[#555] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Cross-tab search hint */}
      {search.trim() && (
        <button
          type="button"
          onClick={() => onSearchInResume(search.trim())}
          className="flex items-center gap-2 text-[13px] text-[#263291] font-medium mb-4 hover:underline cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          Search &ldquo;{search.trim()}&rdquo; in Resume Database →
        </button>
      )}

      {/* Onboarded notice */}
      {onboardedCount > 0 && (
        <div className="flex items-center gap-2 bg-teal-50 border border-teal-200 rounded-xl px-4 py-2.5 mb-3 text-[13px] text-teal-700">
          <UserCheck className="w-4 h-4 shrink-0" />
          <span>
            <strong>{onboardedCount}</strong> candidate{onboardedCount > 1 ? "s" : ""} moved to the <strong>Onboarded</strong> tab.
          </span>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="bg-white rounded-xl p-10 text-center shadow-sm border border-[#f0f0f0]">
          <div className="inline-block w-6 h-6 border-2 border-[#263291] border-t-transparent rounded-full animate-spin mb-2" />
          <p className="text-[13px] text-[#999]">Loading applicants…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-[#f0f0f0]">
          <Users className="w-12 h-12 text-[#ddd] mx-auto mb-3" />
          <p className="text-[15px] font-semibold text-[#555]">
            {search ? "No results found" : "No applications yet"}
          </p>
          <p className="text-[13px] text-[#999] mt-1">
            {search
              ? "Try a different search term."
              : "Post a job to start receiving applications."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] overflow-hidden">
          {filtered.map((a, idx) => {
            const c = a.candidate;
            const avatarColor = getAvatarColor(c.name);
            const initials = getInitials(c.name);
            const isLoading = rowLoading[a.application_id] ?? false;
            const errMsg = rowError[a.application_id] ?? "";
            return (
              <div
                key={a.application_id}
                className={cn(
                  "px-5 py-4 hover:bg-[#fafafa] transition-colors",
                  idx < filtered.length - 1 ? "border-b border-[#f5f5f5]" : ""
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-[14px] mt-0.5"
                    style={{ background: avatarColor }}
                  >
                    {initials}
                  </div>

                  {/* Main info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-[14px] font-semibold text-[#1a1a1a] leading-tight">{c.name}</p>
                      {c.current_designation && (
                        <span className="text-[12px] text-[#888]">&middot; {c.current_designation}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="flex items-center gap-1 text-[12px] text-[#666]">
                        <Briefcase className="w-3.5 h-3.5 text-[#888]" />
                        {a.job_title}
                      </span>
                      <span className="text-[12px] text-[#999]">Applied {a.applied_at}</span>
                      {(c.total_experience || c.experience_type) && (
                        <span className="text-[12px] text-[#777]">
                          Exp: {c.total_experience || c.experience_type}
                        </span>
                      )}
                    </div>

                    {/* Status badge */}
                    <div className="mt-2">
                      <StatusBadge status={a.status} />
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <button
                        disabled={isLoading}
                        onClick={() => handleStatusClick(a.application_id, "Shortlisted")}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full border border-green-400 text-green-700 hover:bg-green-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Shortlist
                      </button>
                      <button
                        disabled={isLoading}
                        onClick={() => handleStatusClick(a.application_id, "Rejected")}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full border border-red-400 text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Reject
                      </button>
                      <button
                        disabled={isLoading}
                        onClick={() => handleStatusClick(a.application_id, "Paused")}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full border border-yellow-400 text-yellow-700 hover:bg-yellow-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Pause
                      </button>
                      {a.status !== "Rejected" && (
                        <button
                          disabled={isLoading}
                          onClick={() => onScheduleInterview(a)}
                          className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Calendar className="w-3 h-3" />
                          Schedule Interview
                        </button>
                      )}
                      {!a.is_onboarded && (
                        <button
                          disabled={isLoading}
                          onClick={() => setOnboardApplicant(a)}
                          className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#0891b2] text-white hover:bg-[#0e7490] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <UserCheck className="w-3 h-3" />
                          Onboard
                        </button>
                      )}
                      {a.is_onboarded && (
                        <span className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-teal-100 text-teal-700">
                          <UserCheck className="w-3 h-3" />
                          Onboarded
                        </span>
                      )}
                      {isLoading && (
                        <div className="w-3.5 h-3.5 border-2 border-[#263291] border-t-transparent rounded-full animate-spin" />
                      )}
                    </div>
                    {errMsg && (
                      <p className="text-[11px] text-red-500 mt-1">{errMsg}</p>
                    )}
                  </div>

                  {/* View Profile */}
                  <button
                    onClick={() => openProfile(a)}
                    className="shrink-0 text-[13px] font-semibold text-white bg-[#263291] hover:bg-[#1e2878] px-4 py-1.5 rounded-lg transition-colors cursor-pointer mt-0.5"
                  >
                    View Profile
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {drawerCandidate && (
        <ProfileDrawer
          candidate={drawerCandidate}
          onClose={() => setDrawerCandidate(null)}
        />
      )}

      {onboardApplicant && (
        <OnboardModal
          applicant={onboardApplicant}
          onClose={() => setOnboardApplicant(null)}
          onSuccess={() => {
            setLocalApplicants((prev) =>
              prev.map((a) =>
                a.application_id === onboardApplicant.application_id
                  ? { ...a, is_onboarded: true }
                  : a
              )
            );
            onOnboardSuccess(onboardApplicant.application_id);
          }}
        />
      )}
    </>
  );
}

// ─── Resume Database Tab ───────────────────────────────────────────────────

interface UnlockModalState {
  candidate: ResumeCandidate;
}

const PER_PAGE = 9;

const EXPERIENCE_OPTIONS = [
  { label: "All Experience", value: "" },
  { label: "Fresher", value: "fresher" },
  { label: "< 1 Year", value: "<1 Year" },
  { label: "1-2 Years", value: "1-2" },
  { label: "2-4 Years", value: "2-4" },
  { label: "3-5 Years", value: "3-5" },
  { label: "4-7 Years", value: "4-7" },
  { label: "5-7 Years", value: "5-7" },
  { label: "7-10 Years", value: "7-10" },
  { label: "10+ Years", value: "10+" },
];

function ResumeDatabaseTab({
  credits,
  onUnlock,
  onTotalChange,
  initialSearch = "",
  onScheduleInterview,
}: {
  credits: number | null;
  onUnlock: (id: number, onSuccess?: (fp: CandidateDetail) => void) => Promise<{ success: boolean; error?: string }>;
  onTotalChange: (total: number) => void;
  initialSearch?: string;
  onScheduleInterview?: (c: ResumeCandidate) => void;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [experience, setExperience] = useState("");
  const [unlockedOnly, setUnlockedOnly] = useState(false);
  const [candidates, setCandidates] = useState<ResumeCandidate[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [unlockModal, setUnlockModal] = useState<UnlockModalState | null>(null);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState("");
  const [drawerCandidate, setDrawerCandidate] = useState<DrawerCandidate | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onTotalChangeRef = useRef(onTotalChange);
  useEffect(() => { onTotalChangeRef.current = onTotalChange; }, [onTotalChange]);

  // Core fetch
  const fetchCandidates = useCallback(async (
    pageNum: number, q: string, reset: boolean, exp: string, unlocked: boolean
  ) => {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    if (reset) setLoading(true); else setLoadingMore(true);
    try {
      const params = new URLSearchParams({
        page: String(pageNum),
        per_page: String(PER_PAGE),
        search: q,
        experience: exp,
        unlocked_only: String(unlocked),
      });
      const res = await fetch(`${API_BASE}/api/employer/resume-db?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json() as { candidates: ResumeCandidate[]; total: number; has_more: boolean; page: number };
        setCandidates((prev) => reset ? data.candidates : [...prev, ...data.candidates]);
        setPage(pageNum);
        setHasMore(data.has_more);
        onTotalChangeRef.current(data.total);
      }
    } catch { /* offline */ }
    finally { if (reset) setLoading(false); else setLoadingMore(false); }
  }, []);

  // Initial load
  useEffect(() => { fetchCandidates(1, initialSearch, true, "", false); }, [fetchCandidates, initialSearch]);

  // Debounced refetch when search/filters change
  useEffect(() => {
    const t = setTimeout(() => { fetchCandidates(1, search, true, experience, unlockedOnly); }, 300);
    return () => clearTimeout(t);
  }, [search, experience, unlockedOnly, fetchCandidates]);

  // Infinite scroll sentinel
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          fetchCandidates(page + 1, search, false, experience, unlockedOnly);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, page, search, experience, unlockedOnly, fetchCandidates]);

  const filtered = candidates; // search is now server-side

  async function handleConfirmUnlock() {
    if (!unlockModal) return;
    setUnlocking(true);
    setUnlockError("");
    const candidateId = unlockModal.candidate.id;
    const result = await onUnlock(candidateId, (fullProfile) => {
      markUnlocked(candidateId, fullProfile);
    });
    setUnlocking(false);
    if (result.success) {
      setUnlockModal(null);
    } else {
      setUnlockError(result.error ?? "Unlock failed. Please try again.");
    }
  }

  function markUnlocked(candidateId: number, fullProfile: CandidateDetail) {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? { ...c, is_unlocked: true, email: fullProfile.email, phone: fullProfile.phone, gender: fullProfile.gender, current_designation: fullProfile.current_designation, current_location: fullProfile.current_location, education_level: fullProfile.education_level, degree: fullProfile.degree, resume_url: fullProfile.resume_url, profile_completion: fullProfile.profile_completion }
          : c
      )
    );
  }

  function openDrawerForUnlocked(c: ResumeCandidate) {
    if (!c.is_unlocked) return;
    setDrawerCandidate({
      id: c.id,
      name: c.name,
      email: c.email ?? "",
      phone: c.phone ?? "",
      gender: c.gender ?? "",
      current_designation: c.current_designation ?? "",
      current_location: c.current_location ?? "",
      experience_type: c.experience_type,
      total_experience: c.total_experience,
      skills: c.skills_preview,
      education_level: c.education_level ?? "",
      degree: c.degree ?? "",
      field_of_study: "",
      resume_url: c.resume_url ?? "",
      profile_completion: c.profile_completion ?? 0,
    });
  }

  return (
    <>
      {/* Credits banner */}
      <div className="flex items-start gap-3 bg-[#f0f3ff] border border-[#c7d0f0] rounded-xl px-4 py-3 mb-5">
        <Lock className="w-4 h-4 text-[#263291] mt-0.5 shrink-0" />
        <p className="text-[13px] text-[#263291]">
          Unlock a candidate&rsquo;s full profile for <strong>100 credits</strong>. Once unlocked, view their details for lifetime.
          {credits !== null && (
            <span className="ml-2 font-semibold">Your balance: {credits.toLocaleString("en-IN")} credits.</span>
          )}
        </p>
        <Link href="/pricing" className="ml-auto shrink-0 text-[12px] text-[#263291] font-semibold underline hover:no-underline">
          Buy Credits
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#aaa]" />
        <input
          type="text"
          placeholder="Search by name, experience, skills…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#e5e7eb] rounded-xl text-[13px] outline-none focus:border-[#263291] transition-colors"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#aaa] hover:text-[#555] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 mb-5 bg-white border border-[#f0f0f0] rounded-xl px-4 py-3 shadow-sm">
        {/* Experience filter */}
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-[#666] whitespace-nowrap">Experience:</span>
          <select
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className="text-[12px] border border-[#e5e7eb] rounded-lg px-2.5 py-1.5 outline-none bg-white text-[#333] cursor-pointer focus:border-[#263291] transition-colors"
          >
            {EXPERIENCE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="w-px h-5 bg-[#e5e7eb]" />

        {/* Unlocked-only toggle */}
        <label className="flex items-center gap-2 cursor-pointer group">
          <input
            type="checkbox"
            checked={unlockedOnly}
            onChange={(e) => setUnlockedOnly(e.target.checked)}
            className="w-3.5 h-3.5 accent-[#263291] cursor-pointer"
          />
          <span className="text-[12px] font-medium text-[#555] group-hover:text-[#263291] transition-colors">
            Unlocked profiles only
          </span>
          {unlockedOnly && (
            <span className="text-[10px] font-semibold bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">
              🔓 Your lifetime profiles
            </span>
          )}
        </label>

        {/* Clear filters */}
        {(experience || unlockedOnly) && (
          <>
            <div className="w-px h-5 bg-[#e5e7eb]" />
            <button
              type="button"
              onClick={() => { setExperience(""); setUnlockedOnly(false); }}
              className="flex items-center gap-1 text-[12px] text-[#888] hover:text-[#eb212d] transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" /> Clear filters
            </button>
          </>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="bg-white rounded-xl p-10 text-center shadow-sm border border-[#f0f0f0]">
          <div className="inline-block w-6 h-6 border-2 border-[#263291] border-t-transparent rounded-full animate-spin mb-2" />
          <p className="text-[13px] text-[#999]">Loading candidates…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-[#f0f0f0]">
          <Users className="w-12 h-12 text-[#ddd] mx-auto mb-3" />
          <p className="text-[15px] font-semibold text-[#555]">
            {search ? "No results found" : "No candidates in the database yet"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const avatarColor = getAvatarColor(c.name);
            const initials = getInitials(c.name);
            const skillTags = c.skills_preview
              ? c.skills_preview.split(",").map((s) => s.trim()).filter(Boolean)
              : [];

            return (
              <div
                key={c.id}
                className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] flex flex-col overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Card header */}
                <div className="p-4 flex items-start gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-[16px]"
                    style={{ background: avatarColor }}
                  >
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-bold text-[#1a1a1a] leading-tight truncate">{c.name}</p>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          background: c.experience_type === "fresher" ? "#f0fdf4" : "#f0f3ff",
                          color: c.experience_type === "fresher" ? "#16a34a" : "#263291",
                        }}
                      >
                        {c.experience_type === "fresher" ? "Fresher" : c.experience_type === "experienced" ? "Experienced" : c.experience_type || "—"}
                      </span>
                      {c.total_experience && (
                        <span className="text-[11px] text-[#888]">{c.total_experience}</span>
                      )}
                      <span
                        className="text-[10px] font-medium px-2 py-0.5 rounded-full ml-auto"
                        style={{
                          background: c.profile_method === "ai" ? "#fef3c7" : "#f9fafb",
                          color: c.profile_method === "ai" ? "#d97706" : "#6b7280",
                        }}
                      >
                        {c.profile_method === "ai" ? "AI" : "Manual"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                <div className="px-4 pb-3">
                  {skillTags.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {skillTags.map((s, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded-full border border-[#e5e7eb] bg-[#fafafa] text-[#555]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#bbb] italic">No skills listed</p>
                  )}
                </div>

                {/* Divider */}
                <div className="border-t border-[#f5f5f5] mx-4" />

                {/* Footer actions */}
                <div className="p-4 flex flex-col gap-2">
                  {c.is_unlocked ? (
                    <>
                      <button
                        onClick={() => openDrawerForUnlocked(c)}
                        className="w-full flex items-center justify-center gap-2 bg-[#16a34a] hover:bg-[#15803d] text-white text-[13px] font-semibold py-2 rounded-lg transition-colors cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4" />
                        View Full Details
                      </button>
                      {onScheduleInterview && (
                        <button
                          onClick={() => onScheduleInterview(c)}
                          className="w-full flex items-center justify-center gap-2 bg-white border border-[#263291] text-[#263291] hover:bg-[#263291] hover:text-white text-[13px] font-semibold py-2 rounded-lg transition-colors cursor-pointer"
                        >
                          <Calendar className="w-4 h-4" />
                          Schedule Interview
                          <span className="text-[10px] opacity-70 ml-1">100 cr</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={() => setUnlockModal({ candidate: c })}
                      className="w-full flex items-center justify-center gap-2 bg-[#263291] hover:bg-[#1e2878] text-white text-[13px] font-semibold py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <Lock className="w-4 h-4" />
                      Unlock for 100 credits
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Infinite scroll sentinel + loading indicator */}
      {!loading && (
        <>
          {loadingMore && (
            <div className="flex justify-center items-center py-6 gap-2 text-[13px] text-[#888]">
              <div className="w-5 h-5 border-2 border-[#263291] border-t-transparent rounded-full animate-spin" />
              Loading more candidates…
            </div>
          )}
          {!hasMore && candidates.length > 0 && (
            <p className="text-center text-[12px] text-[#aaa] py-4">
              All {candidates.length} candidates loaded
            </p>
          )}
          <div ref={sentinelRef} className="h-4" aria-hidden />
        </>
      )}

      {/* Unlock modal */}
      {unlockModal && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => { if (!unlocking) { setUnlockModal(null); setUnlockError(""); } }}
          />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl z-50 w-[400px] max-w-[calc(100vw-32px)] p-6">
            <h2 className="text-[17px] font-bold text-[#1a1a1a] mb-2">Unlock Candidate Profile</h2>
            <p className="text-[13px] text-[#555] mb-4">
              This will deduct <strong>100 credits</strong> from your balance. You&rsquo;ll gain lifetime access to{" "}
              <strong>{unlockModal.candidate.name}</strong>&rsquo;s full contact details and profile.
            </p>
            {credits !== null && (
              <div className="bg-[#f0f3ff] rounded-lg px-4 py-2.5 mb-4">
                <p className="text-[13px] text-[#263291]">
                  Your current balance: <strong>{credits.toLocaleString("en-IN")} credits</strong>
                </p>
                {credits < 100 && (
                  <p className="text-[12px] text-[#dc2626] mt-1">
                    Insufficient credits.{" "}
                    <Link href="/pricing" className="underline font-semibold">
                      Buy more credits
                    </Link>
                  </p>
                )}
              </div>
            )}
            {unlockError && (
              <div className="flex items-start gap-2 bg-[#fef2f2] border border-[#fecaca] rounded-lg px-3 py-2.5 mb-4">
                <AlertCircle className="w-4 h-4 text-[#dc2626] shrink-0 mt-0.5" />
                <p className="text-[12px] text-[#dc2626]">
                  {unlockError}{" "}
                  {unlockError.toLowerCase().includes("credit") && (
                    <Link href="/pricing" className="underline font-semibold">
                      Buy credits
                    </Link>
                  )}
                </p>
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={handleConfirmUnlock}
                disabled={unlocking || (credits !== null && credits < 100)}
                className="flex-1 flex items-center justify-center gap-2 bg-[#263291] hover:bg-[#1e2878] text-white text-[13px] font-semibold py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {unlocking ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Unlocking…</>
                ) : (
                  <>Confirm &amp; Unlock</>
                )}
              </button>
              <button
                onClick={() => { setUnlockModal(null); setUnlockError(""); }}
                disabled={unlocking}
                className="flex-1 text-[13px] font-semibold text-[#555] bg-[#f9fafb] border border-[#e5e7eb] hover:bg-[#f3f4f6] py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}

      {/* Profile drawer for unlocked candidates */}
      {drawerCandidate && (
        <ProfileDrawer
          candidate={drawerCandidate}
          onClose={() => setDrawerCandidate(null)}
        />
      )}
    </>
  );
}

// ─── Onboarded Tab ────────────────────────────────────────────────────────

function OnboardedTab({
  list,
  loading,
  onRemove,
}: {
  list: OnboardedCandidate[];
  loading: boolean;
  onRemove: (onboardingId: number) => void;
}) {
  const [drawerCandidate, setDrawerCandidate] = useState<DrawerCandidate | null>(null);
  const [removing, setRemoving] = useState<number | null>(null);

  async function handleRemove(ob: OnboardedCandidate) {
    setRemoving(ob.onboarding_id);
    try {
      const token = localStorage.getItem("tw_token");
      const res = await fetch(`${API_BASE}/api/employer/onboardings/${ob.onboarding_id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok || res.status === 204) {
        onRemove(ob.onboarding_id);
      }
    } catch { /* ignore */ }
    finally { setRemoving(null); }
  }

  function openProfile(ob: OnboardedCandidate) {
    setDrawerCandidate({
      id: ob.candidate_id,
      name: ob.name,
      email: ob.email,
      phone: ob.phone,
      gender: ob.gender,
      current_designation: ob.current_designation,
      current_location: ob.current_location,
      experience_type: ob.experience_type,
      total_experience: ob.total_experience,
      skills: ob.skills,
      education_level: ob.education_level,
      degree: "",
      field_of_study: "",
      resume_url: ob.resume_url,
      profile_completion: 0,
    });
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-10 text-center shadow-sm border border-[#f0f0f0]">
        <div className="inline-block w-6 h-6 border-2 border-[#263291] border-t-transparent rounded-full animate-spin mb-2" />
        <p className="text-[13px] text-[#999]">Loading onboarded candidates…</p>
      </div>
    );
  }

  if (list.length === 0) {
    return (
      <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-[#f0f0f0]">
        <UserCheck className="w-12 h-12 text-[#ddd] mx-auto mb-3" />
        <p className="text-[15px] font-semibold text-[#555]">No candidates onboarded yet</p>
        <p className="text-[13px] text-[#999] mt-1">Onboard candidates from the Applied Candidates tab.</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] overflow-hidden">
        {list.map((ob, idx) => {
          const avatarColor = getAvatarColor(ob.name);
          const initials = getInitials(ob.name);
          const skillTags = ob.skills
            ? ob.skills.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 4)
            : [];
          const isRemoving = removing === ob.onboarding_id;

          return (
            <div
              key={ob.onboarding_id}
              className={cn(
                "px-5 py-4 hover:bg-[#fafafa] transition-colors",
                idx < list.length - 1 ? "border-b border-[#f5f5f5]" : ""
              )}
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-[14px] mt-0.5"
                  style={{ background: avatarColor }}
                >
                  {initials}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[14px] font-semibold text-[#1a1a1a] leading-tight">{ob.name}</p>
                    {ob.current_designation && (
                      <span className="text-[12px] text-[#888]">&middot; {ob.current_designation}</span>
                    )}
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-teal-100 text-teal-700 font-semibold flex items-center gap-1">
                      <UserCheck className="w-3 h-3" /> Onboarded
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    {ob.current_location && (
                      <span className="flex items-center gap-1 text-[12px] text-[#666]">
                        <MapPin className="w-3.5 h-3.5 text-[#888]" />
                        {ob.current_location}
                      </span>
                    )}
                    {(ob.total_experience || ob.experience_type) && (
                      <span className="text-[12px] text-[#777]">
                        Exp: {ob.total_experience || ob.experience_type}
                      </span>
                    )}
                    <span className="text-[12px] text-[#999]">
                      Onboarded {new Date(ob.onboarded_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>

                  {/* Skills */}
                  {skillTags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {skillTags.map((s, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-full border border-[#e5e7eb] bg-[#fafafa] text-[#555]">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  {ob.notes && (
                    <p className="text-[12px] text-[#666] mt-1.5 italic">&ldquo;{ob.notes}&rdquo;</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 mt-0.5">
                  <button
                    onClick={() => openProfile(ob)}
                    className="text-[13px] font-semibold text-white bg-[#263291] hover:bg-[#1e2878] px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    View Profile
                  </button>
                  <button
                    onClick={() => handleRemove(ob)}
                    disabled={isRemoving}
                    className="p-1.5 rounded-lg text-[#dc2626] hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                    title="Remove onboarding"
                  >
                    {isRemoving
                      ? <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                      : <Trash2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {drawerCandidate && (
        <ProfileDrawer
          candidate={drawerCandidate}
          onClose={() => setDrawerCandidate(null)}
        />
      )}
    </>
  );
}

// ─── Schedule interview from Resume DB ────────────────────────────────────

interface EmployerJobOption { id: number; title: string; }

function ScheduleInterviewFromResumeModal({
  candidate,
  credits,
  onClose,
  onSuccess,
}: {
  candidate: ResumeCandidate;
  credits: number | null;
  onClose: () => void;
  onSuccess: (creditsRemaining: number) => void;
}) {
  const [form, setForm] = useState({ scheduled_date: "", scheduled_time: "", interview_type: "In-Person", notes: "", job_id: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [jobs, setJobs] = useState<EmployerJobOption[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    fetch(`${API_BASE}/api/employer/jobs`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.ok ? r.json() : [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((data: any[]) => setJobs(data.map((j) => ({ id: j.id, title: j.title }))))
      .catch(() => {});
  }, []);

  async function handleSubmit() {
    if (!form.scheduled_date) { setError("Please select a date."); return; }
    setError(""); setSubmitting(true);
    const token = localStorage.getItem("tw_token");
    const payload = {
      scheduled_date: form.scheduled_date,
      scheduled_time: form.scheduled_time,
      interview_type: form.interview_type,
      notes: form.notes,
      job_id: form.job_id ? Number(form.job_id) : null,
    };
    try {
      const res = await fetch(`${API_BASE}/api/employer/candidates/${candidate.id}/schedule-interview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({})) as { message?: string; detail?: string; credits_remaining?: number };
      if (res.ok) {
        onSuccess(data.credits_remaining ?? 0);
        onClose();
      } else {
        setError(data.detail ?? "Failed to schedule interview.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const insufficient = credits !== null && credits < 100;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={() => { if (!submitting) onClose(); }} />
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl z-50 w-[420px] max-w-[calc(100vw-32px)] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[16px] font-bold text-[#1a1a1a]">Schedule Interview</h3>
          <button type="button" onClick={onClose} className="p-1.5 hover:bg-[#f3f4f6] rounded-lg cursor-pointer">
            <X className="w-5 h-5 text-[#888]" />
          </button>
        </div>

        {/* Candidate info */}
        <div className="flex items-center gap-3 bg-[#f0f3ff] rounded-xl px-4 py-3 mb-5">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0"
            style={{ background: getAvatarColor(candidate.name) }}>
            {getInitials(candidate.name)}
          </div>
          <div>
            <p className="text-[14px] font-semibold text-[#263291]">{candidate.name}</p>
            {candidate.current_designation && (
              <p className="text-[12px] text-[#555]">{candidate.current_designation}</p>
            )}
          </div>
        </div>

        {/* Credit warning */}
        <div className={`flex items-start gap-2 text-[12px] rounded-lg px-3 py-2 mb-4 ${insufficient ? "bg-orange-50 text-orange-700 border border-orange-200" : "bg-[#f0f3ff] text-[#263291] border border-[#c7d0f0]"}`}>
          <Calendar className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {insufficient
              ? `Insufficient credits. You have ${credits} but need 100. `
              : `100 credits will be deducted. Balance: ${credits?.toLocaleString("en-IN") ?? "—"} credits. `}
            {insufficient && <Link href="/pricing" className="underline font-semibold">Buy Credits →</Link>}
          </span>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 text-[12px] border border-red-200 rounded-lg px-3 py-2 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <div className="space-y-3 mb-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#444] mb-1">Date *</label>
              <input type="date" value={form.scheduled_date} min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setForm((p) => ({ ...p, scheduled_date: e.target.value }))}
                className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#444] mb-1">Time</label>
              <input type="time" value={form.scheduled_time}
                onChange={(e) => setForm((p) => ({ ...p, scheduled_time: e.target.value }))}
                className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white" />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#444] mb-1">Interview Type</label>
            <select value={form.interview_type} onChange={(e) => setForm((p) => ({ ...p, interview_type: e.target.value }))}
              className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white">
              {["In-Person", "Video Call", "Phone"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#444] mb-1">
              Job Position
              <span className="ml-1 text-[#aaa] font-normal">(optional)</span>
            </label>
            <select
              value={form.job_id}
              onChange={(e) => setForm((p) => ({ ...p, job_id: e.target.value }))}
              className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white"
            >
              <option value="">— Select a job (optional) —</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>{j.title}</option>
              ))}
            </select>
            <p className="text-[11px] text-[#aaa] mt-1">Link this interview to one of your job postings.</p>
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#444] mb-1">Notes</label>
            <textarea value={form.notes} rows={3} placeholder="Add any notes or instructions for the candidate…"
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              className="w-full px-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white resize-none" />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 text-[13px] font-semibold text-[#555] bg-white border border-[#ddd] hover:bg-[#f9fafb] rounded-xl transition-colors cursor-pointer">
            Cancel
          </button>
          <button type="button" onClick={handleSubmit} disabled={submitting || insufficient}
            className="flex-1 py-2.5 text-[13px] font-bold text-white bg-[#263291] hover:bg-[#1e2878] rounded-xl transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {submitting ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Scheduling…</> : "Confirm — 100 credits"}
          </button>
        </div>
      </div>
    </>
  );
}


// ─── Inner page (uses useSearchParams) ────────────────────────────────────

function ApplicantsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";

  const [activeTab, setActiveTab] = useState<"applied" | "resume-db" | "onboarded">("applied");
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(true);
  const [credits, setCredits] = useState<number | null>(null);
  const [resumeTotal, setResumeTotal] = useState(0);
  const [resumeDbInitialSearch, setResumeDbInitialSearch] = useState("");
  const [scheduleInterviewApplicant, setScheduleInterviewApplicant] = useState<Applicant | null>(null);
  const [scheduleResumeCandidate, setScheduleResumeCandidate] = useState<ResumeCandidate | null>(null);
  const [onboardedList, setOnboardedList] = useState<OnboardedCandidate[]>([]);
  const [loadingOnboarded, setLoadingOnboarded] = useState(false);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  const routerRef = useRef(router);
  useEffect(() => { routerRef.current = router; }, [router]);

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    const userType = localStorage.getItem("tw_user_type");
    if (!token || userType !== "employer") {
      routerRef.current.replace("/login");
      return;
    }
    const headers = { Authorization: `Bearer ${token}` };
    let cancelled = false;

    Promise.allSettled([
      fetch(`${API_BASE}/api/employer/applicants`, { headers }),
      fetch(`${API_BASE}/api/employer/credits`, { headers }),
      fetch(`${API_BASE}/api/employer/resume-db?page=1&per_page=1`, { headers }),
      fetch(`${API_BASE}/api/employer/onboarded`, { headers }),
    ]).then(async ([applicantsRes, creditsRes, resumeCountRes, onboardedRes]) => {
      if (cancelled) return;

      if (applicantsRes.status === "fulfilled" && applicantsRes.value.ok) {
        const data = (await applicantsRes.value.json()) as Applicant[];
        if (!cancelled) setApplicants(data);
      }
      if (!cancelled) setLoadingApplicants(false);

      if (creditsRes.status === "fulfilled" && creditsRes.value.ok) {
        const d = (await creditsRes.value.json()) as { credits: number };
        if (!cancelled) setCredits(d.credits);
      }

      if (resumeCountRes.status === "fulfilled" && resumeCountRes.value.ok) {
        const d = (await resumeCountRes.value.json()) as { total: number };
        if (!cancelled) setResumeTotal(d.total ?? 0);
      }

      if (onboardedRes.status === "fulfilled" && onboardedRes.value.ok) {
        const d = (await onboardedRes.value.json()) as OnboardedCandidate[];
        if (!cancelled) setOnboardedList(d);
      }
    }).catch(() => {
      if (!cancelled) setLoadingApplicants(false);
    });

    return () => { cancelled = true; };
  }, []);

  async function handleUnlock(
    candidateId: number,
    onSuccess?: (fullProfile: CandidateDetail) => void,
  ): Promise<{ success: boolean; error?: string }> {
    const token = localStorage.getItem("tw_token");
    if (!token) return { success: false, error: "Not authenticated." };

    try {
      const res = await fetch(`${API_BASE}/api/employer/candidates/${candidateId}/unlock`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { credits_remaining?: number };
        if (data.credits_remaining !== undefined) setCredits(data.credits_remaining);

        const profileRes = await fetch(`${API_BASE}/api/employer/candidates/${candidateId}/full`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (profileRes.ok) {
          const fullProfile = (await profileRes.json()) as CandidateDetail;
          onSuccess?.(fullProfile);
        }
        return { success: true };
      } else {
        const err = (await res.json()) as { detail?: string };
        return { success: false, error: err.detail ?? "Unlock failed." };
      }
    } catch {
      return { success: false, error: "Network error. Please try again." };
    }
  }

  async function handleStatusChange(
    applicationId: number,
    newStatus: string,
  ): Promise<{ success: boolean; error?: string }> {
    const token = localStorage.getItem("tw_token");
    if (!token) return { success: false, error: "Not authenticated." };
    try {
      const res = await fetch(`${API_BASE}/api/employer/applications/${applicationId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) return { success: true };
      const err = (await res.json()) as { detail?: string };
      return { success: false, error: err.detail ?? "Failed to update status." };
    } catch {
      return { success: false, error: "Network error." };
    }
  }

  const TABS = [
    { id: "applied" as const, label: "Applied Candidates", count: new Set(applicants.filter((a) => a.status !== "Onboarded" && !a.is_onboarded).map((a) => a.candidate.id)).size },
    { id: "resume-db" as const, label: "Resume Database", count: resumeTotal },
    { id: "onboarded" as const, label: "Onboarded", count: onboardedList.length },
  ] as const;

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-[20px] font-bold text-[#1a1a1a]">Applicants</h1>
        {credits !== null && (
          <div className="flex items-center gap-2 bg-white border border-[#e5e7eb] rounded-lg px-3 py-1.5 shadow-sm">
            <span className="text-[12px] text-[#888]">Credits:</span>
            <span className="text-[14px] font-bold text-[#263291]">{credits.toLocaleString("en-IN")}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-white rounded-xl px-4 py-2 shadow-sm border border-[#f0f0f0] mb-5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer",
              activeTab === tab.id
                ? "bg-[#f0f3ff] text-[#263291]"
                : "text-[#666] hover:bg-[#f9fafb]"
            )}
          >
            {tab.label}
            <span
              className={cn(
                "text-[11px] px-1.5 py-0.5 rounded-full font-semibold leading-none",
                activeTab === tab.id ? "bg-[#263291] text-white" : "bg-[#f0f3ff] text-[#263291]"
              )}
            >
              {fmtBadge(tab.count)}
            </span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "applied" && (
        <AppliedCandidatesTab
          applicants={applicants}
          loading={loadingApplicants}
          onSearchInResume={(q) => { setResumeDbInitialSearch(q); setActiveTab("resume-db"); }}
          onStatusChange={handleStatusChange}
          onScheduleInterview={setScheduleInterviewApplicant}
          onOnboardSuccess={async (applicationId) => {
            // Mark applicant as onboarded in parent state
            setApplicants((prev) =>
              prev.map((a) =>
                a.application_id === applicationId ? { ...a, is_onboarded: true } : a
              )
            );
            // Reload onboarded list
            setLoadingOnboarded(true);
            try {
              const token = localStorage.getItem("tw_token");
              const res = await fetch(`${API_BASE}/api/employer/onboarded`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              if (res.ok) setOnboardedList(await res.json() as OnboardedCandidate[]);
            } catch { /* ignore */ }
            finally { setLoadingOnboarded(false); }
          }}
          initialSearch={urlSearch}
        />
      )}
      {activeTab === "resume-db" && (
        <ResumeDatabaseTab
          credits={credits}
          onUnlock={handleUnlock}
          onTotalChange={setResumeTotal}
          initialSearch={resumeDbInitialSearch}
          onScheduleInterview={setScheduleResumeCandidate}
        />
      )}
      {activeTab === "onboarded" && (
        <OnboardedTab
          list={onboardedList}
          loading={loadingOnboarded}
          onRemove={(onboardingId) => {
            setOnboardedList((prev) => prev.filter((o) => o.onboarding_id !== onboardingId));
          }}
        />
      )}

      {/* Schedule interview modal — from Applied tab */}
      {scheduleInterviewApplicant && (
        <ScheduleInterviewModal
          applicant={scheduleInterviewApplicant}
          credits={credits}
          onClose={() => setScheduleInterviewApplicant(null)}
          onSuccess={(cr) => setCredits(cr)}
        />
      )}

      {/* Schedule interview modal — from Resume Database tab */}
      {scheduleResumeCandidate && (
        <ScheduleInterviewFromResumeModal
          candidate={scheduleResumeCandidate}
          credits={credits}
          onClose={() => setScheduleResumeCandidate(null)}
          onSuccess={(cr) => setCredits(cr)}
        />
      )}
    </div>
  );
}

// ─── Page (Suspense boundary for useSearchParams) ─────────────────────────

export default function ApplicantsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-32">
        <div className="w-6 h-6 border-2 border-[#263291] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <ApplicantsPageContent />
    </Suspense>
  );
}
