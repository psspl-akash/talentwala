"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  MapPin,
  Clock,
  Briefcase,
  Users,
  GraduationCap,
  IndianRupee,
  Tag,
  CalendarDays,
  Hash,
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface Job {
  id: number;
  title: string;
  category: string;
  location: string;
  job_type: string;
  status: string;
  vacancies: number;
  experience: string;
  education: string;
  salary_type: string;
  salary_min: string;
  salary_max: string;
  description: string;
  skills: string;
  created_at: string;
  deadline?: string | null;
  applications: number;
}

const STATUS_STYLE: Record<string, { bg: string; text: string; border: string }> = {
  Active:   { bg: "#f0fdf4", text: "#16a34a", border: "#bbf7d0" },
  Draft:    { bg: "#fff7ed", text: "#ea580c", border: "#fed7aa" },
  Closed:   { bg: "#fef2f2", text: "#dc2626", border: "#fecaca" },
  Paused:   { bg: "#f0f9ff", text: "#0284c7", border: "#bae6fd" },
  Archived: { bg: "#f9fafb", text: "#6b7280", border: "#e5e7eb" },
};

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.Draft;
  return (
    <span
      className="inline-flex items-center text-[13px] font-semibold px-3 py-1 rounded-full border"
      style={{ background: s.bg, color: s.text, borderColor: s.border }}
    >
      {status}
    </span>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-[#f0f3ff] flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-[#263291]" />
      </div>
      <div>
        <p className="text-[11px] text-[#999] uppercase tracking-wide font-medium">{label}</p>
        <p className="text-[14px] text-[#333] font-medium mt-0.5">{value}</p>
      </div>
    </div>
  );
}

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function load() {
      const token = localStorage.getItem("tw_token");
      if (!token) { router.replace("/login"); return; }
      try {
        const res = await fetch(`${API_BASE}/api/employer/jobs/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 404) { setError("Job not found."); return; }
        if (!res.ok) { setError("Failed to load job."); return; }
        setJob(await res.json());
      } catch {
        setError("Cannot reach the server.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this job? This cannot be undone.")) return;
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE}/api/employer/jobs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok || res.status === 204) router.push("/employer/all-jobs");
    } catch { /* ignore */ }
    finally { setDeleting(false); }
  }

  function fmtDeadline(iso: string): string {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  function salaryDisplay(job: Job) {
    if (!job.salary_min && !job.salary_max) return "Not Disclosed";
    const fmt = (v: string) => v ? `₹${Number(v).toLocaleString("en-IN")}` : "";
    const range = [fmt(job.salary_min), fmt(job.salary_max)].filter(Boolean).join(" – ");
    return `${range} / ${job.salary_type}`;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[14px] text-[#999]">
        Loading job details…
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <p className="text-[14px] text-[#555]">{error || "Job not found."}</p>
        <Link href="/employer/all-jobs" className="mt-3 text-[13px] text-[#263291] hover:underline">
          ← Back to All Jobs
        </Link>
      </div>
    );
  }

  const skillsList = job.skills ? job.skills.split(",").map((s) => s.trim()).filter(Boolean) : [];

  return (
    <div className="max-w-[860px]">
      {/* Back */}
      <button
        onClick={() => router.push("/employer/all-jobs")}
        className="flex items-center gap-2 text-[13px] text-[#666] hover:text-[#263291] transition-colors mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Jobs
      </button>

      {/* Header card */}
      <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] p-6 mb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#e9ecf5] flex items-center justify-center shrink-0">
              <Briefcase className="w-7 h-7 text-[#263291]" />
            </div>
            <div>
              <h1 className="text-[20px] font-bold text-[#1a1a1a] leading-tight">{job.title}</h1>
              <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                <span className="text-[12px] text-[#aaa] font-mono">
                  {"JPR" + String(job.id).padStart(4, "0") + "JB"}
                </span>
                {job.location && (
                  <span className="flex items-center gap-1 text-[13px] text-[#666]">
                    <MapPin className="w-3.5 h-3.5" /> {job.location}
                  </span>
                )}
                {job.job_type && (
                  <span className="flex items-center gap-1 text-[13px] text-[#666]">
                    <Clock className="w-3.5 h-3.5" /> {job.job_type}
                  </span>
                )}
                <span className="flex items-center gap-1 text-[13px] text-[#666]">
                  <CalendarDays className="w-3.5 h-3.5" /> Posted {job.created_at}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge status={job.status} />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-3 mt-5 pt-4 border-t border-[#f5f5f5]">
          <Link
            href={`/employer/edit-job/${job.id}`}
            className="flex items-center gap-2 bg-[#263291] text-white text-[13px] font-semibold px-4 py-2 rounded-lg hover:bg-[#1d2577] transition-colors"
          >
            <Pencil className="w-4 h-4" /> Edit Job
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-2 border border-[#fecaca] text-[#dc2626] text-[13px] font-semibold px-4 py-2 rounded-lg hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            {deleting ? "Deleting…" : "Delete Job"}
          </button>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        {/* Overview */}
        <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] p-6">
          <h2 className="text-[14px] font-semibold text-[#1a1a1a] mb-4">Overview</h2>
          <div className="space-y-4">
            <InfoRow icon={Hash}        label="Category"    value={job.category} />
            <InfoRow icon={Clock}       label="Job Type"    value={job.job_type} />
            <InfoRow icon={MapPin}      label="Location"    value={job.location} />
            <InfoRow icon={Users}       label="Vacancies"   value={String(job.vacancies)} />
            <InfoRow
              icon={CalendarDays}
              label="Expires On"
              value={job.deadline ? fmtDeadline(job.deadline) : "No Expiry"}
            />
          </div>
        </div>

        {/* Requirements */}
        <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] p-6">
          <h2 className="text-[14px] font-semibold text-[#1a1a1a] mb-4">Requirements</h2>
          <div className="space-y-4">
            <InfoRow icon={Briefcase}      label="Experience"  value={job.experience || "Any"} />
            <InfoRow icon={GraduationCap}  label="Education"   value={job.education  || "Any"} />
            <InfoRow icon={IndianRupee}    label="Salary"      value={salaryDisplay(job)} />
          </div>
        </div>
      </div>

      {/* Skills */}
      {skillsList.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] p-6 mb-5">
          <h2 className="text-[14px] font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#263291]" /> Key Skills
          </h2>
          <div className="flex flex-wrap gap-2">
            {skillsList.map((s, i) => (
              <span
                key={i}
                className="bg-[#eef0fb] text-[#263291] text-[12px] font-medium px-3 py-1.5 rounded-full"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Description */}
      <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] p-6">
        <h2 className="text-[14px] font-semibold text-[#1a1a1a] mb-4">Job Description</h2>
        <div
          className={cn(
            "text-[14px] text-[#444] leading-relaxed whitespace-pre-wrap"
          )}
        >
          {job.description}
        </div>
      </div>
    </div>
  );
}
