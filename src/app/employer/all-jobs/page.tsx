"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  MoreVertical,
  Trash2,
  Pencil,
  Eye,
  MapPin,
  Clock,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PER_PAGE = 10;
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface Job {
  id: number;
  title: string;
  location: string;
  job_type: string;
  status: string;
  vacancies: number;
  created_at: string;
  deadline?: string | null;
  applications: number;
}

function fmtDeadline(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const ALL_STATUSES = ["All", "Active", "Draft", "Closed", "Paused", "Archived"];

const STATUS_STYLE: Record<string, { bg: string; text: string; border: string }> = {
  Active:   { bg: "#f0fdf4", text: "#16a34a", border: "#bbf7d0" },
  Draft:    { bg: "#fff7ed", text: "#ea580c", border: "#fed7aa" },
  Closed:   { bg: "#fef2f2", text: "#dc2626", border: "#fecaca" },
  Paused:   { bg: "#f0f9ff", text: "#0284c7", border: "#bae6fd" },
  Archived: { bg: "#f9fafb", text: "#6b7280", border: "#e5e7eb" },
};

function jobRef(id: number) {
  return "JPR" + String(id).padStart(4, "0") + "JB";
}

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.Draft;
  return (
    <span
      className="inline-block text-[12px] font-medium px-2.5 py-0.5 rounded border"
      style={{ background: s.bg, color: s.text, borderColor: s.border }}
    >
      {status}
    </span>
  );
}

// ─── Row-level action menu ─────────────────────────────────────────────────

function ActionMenu({
  jobId,
  onDelete,
  deleteLoading,
}: {
  jobId: number;
  onDelete: (id: number) => void;
  deleteLoading: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((p) => !p); }}
        className="p-1.5 hover:bg-[#f3f4f6] rounded-lg transition-colors cursor-pointer"
      >
        <MoreVertical className="w-4 h-4 text-[#888]" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-[#e5e7eb] shadow-xl py-1 z-50">
          <button
            onClick={() => { setOpen(false); router.push(`/employer/jobs/${jobId}`); }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-[#444] hover:bg-[#f9fafb] transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#888]" />
            View Details
          </button>
          <button
            onClick={() => { setOpen(false); router.push(`/employer/edit-job/${jobId}`); }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-[#444] hover:bg-[#f9fafb] transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4 text-[#888]" />
            <span className="flex-1 text-left">Edit Job</span>
            <span className="text-[10px] text-[#999] font-medium">150 cr</span>
          </button>
          <div className="my-1 border-t border-[#f0f0f0]" />
          {!confirmDelete ? (
            <button
              onClick={(e) => { e.stopPropagation(); setConfirmDelete(true); }}
              disabled={deleteLoading}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-[#dc2626] hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete Job
            </button>
          ) : (
            <div className="px-3 py-2.5 bg-red-50 border-t border-red-100">
              <p className="text-[11px] text-[#dc2626] font-semibold mb-1 flex items-center gap-1">
                <Trash2 className="w-3 h-3" /> Costs 200 credits
              </p>
              <p className="text-[11px] text-[#555] mb-2">This action cannot be undone.</p>
              <div className="flex gap-1.5">
                <button
                  onClick={() => { onDelete(jobId); setOpen(false); setConfirmDelete(false); }}
                  disabled={deleteLoading}
                  className="flex-1 text-[11px] font-bold text-white bg-[#dc2626] hover:bg-[#b91c1c] py-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  {deleteLoading ? "…" : "Confirm"}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setConfirmDelete(false); }}
                  className="flex-1 text-[11px] font-semibold text-[#555] bg-white border border-[#ddd] hover:bg-[#f9fafb] py-1.5 rounded-md transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export default function AllJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const fetchJobs = useCallback(async () => {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/employer/jobs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setJobs(await res.json());
    } catch { /* backend offline */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  async function handleDelete(jobId: number) {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    setDeleteLoading(jobId);
    try {
      const res = await fetch(`${API_BASE}/api/employer/jobs/${jobId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok || res.status === 204) {
        setJobs((prev) => prev.filter((j) => j.id !== jobId));
      }
    } catch { /* ignore */ }
    finally { setDeleteLoading(null); }
  }

  const filtered = activeTab === "All" ? jobs : jobs.filter((j) => j.status === activeTab);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safeP = Math.min(page, totalPages);
  const pageJobs = filtered.slice((safeP - 1) * PER_PAGE, safeP * PER_PAGE);
  const startPage = Math.max(1, Math.min(safeP - 2, totalPages - 4));
  const endPage   = Math.min(totalPages, startPage + 4);
  const pageNumbers = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <h1 className="text-[20px] font-bold text-[#1a1a1a]">All Jobs</h1>
          <select className="text-[13px] border border-[#e5e7eb] rounded-lg px-3 py-1.5 outline-none bg-white text-[#555] cursor-pointer">
            <option>All Jobs</option>
          </select>
        </div>
        <Link
          href="/employer/post-job"
          className="flex items-center gap-2 bg-[#eb212d] text-white text-[13px] font-semibold px-4 py-2 rounded-lg hover:bg-[#c91a25] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Post a Job
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 bg-white rounded-xl px-4 py-2 shadow-sm border border-[#f0f0f0] mb-5 overflow-x-auto">
        {ALL_STATUSES.map((tab) => {
          const count = tab === "All" ? jobs.length : jobs.filter((j) => j.status === tab).length;
          const dotColor = STATUS_STYLE[tab]?.text ?? "#263291";
          return (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setPage(1); }}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer",
                activeTab === tab ? "bg-[#f0f3ff] text-[#263291]" : "text-[#666] hover:bg-[#f9fafb]"
              )}
            >
              {tab !== "All" && (
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: dotColor }} />
              )}
              {tab}
              {count > 0 && (
                <span
                  className={cn(
                    "text-[11px] px-1.5 py-0.5 rounded-full font-semibold leading-none",
                    activeTab === tab ? "bg-[#263291] text-white" : "bg-[#f0f3ff] text-[#263291]"
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Jobs count */}
      <p className="text-[13px] text-[#888] mb-3">
        {loading ? "Loading…" : filtered.length > 0
          ? `Showing ${(safeP - 1) * PER_PAGE + 1}–${Math.min(safeP * PER_PAGE, filtered.length)} of ${filtered.length} job${filtered.length !== 1 ? "s" : ""}`
          : "0 jobs"}
      </p>

      {/* Table — horizontal scroll on mobile */}
      <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] overflow-x-auto">
        <div className="min-w-[640px]">
        {/* Header */}
        <div className="grid grid-cols-[2fr_1fr_1fr_80px_110px_60px] px-5 py-3 bg-[#f9fafb] border-b border-[#f0f0f0] rounded-tl-xl rounded-tr-xl">
          {["Job", "Status", "Date Posted", "Vacancies", "Applications", "Actions"].map((h) => (
            <span key={h} className="text-[12px] font-semibold text-[#888] uppercase tracking-wide">
              {h}
            </span>
          ))}
        </div>

        {loading ? (
          <div className="px-5 py-10 text-center text-[13px] text-[#999]">Loading jobs…</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center rounded-b-xl">
            <Briefcase className="w-10 h-10 text-[#ddd] mb-3" />
            <p className="text-[14px] font-medium text-[#555]">No jobs found</p>
            <p className="text-[13px] text-[#999] mt-1">
              {activeTab === "All" ? "You haven't posted any jobs yet." : `No ${activeTab.toLowerCase()} jobs.`}
            </p>
            {activeTab === "All" && (
              <Link
                href="/employer/post-job"
                className="mt-4 inline-block bg-[#eb212d] text-white text-[13px] font-semibold px-5 py-2 rounded-lg hover:bg-[#c91a25] transition-colors"
              >
                Post a Job
              </Link>
            )}
          </div>
        ) : (
          pageJobs.map((job, idx) => (
            <div
              key={job.id}
              className={cn(
                "grid grid-cols-[2fr_1fr_1fr_80px_110px_60px] px-5 py-4 items-center hover:bg-[#fafafa] transition-colors",
                idx < pageJobs.length - 1 ? "border-b border-[#f5f5f5]" : "rounded-b-xl"
              )}
            >
              {/* Job info */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#e9ecf5] flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4 text-[#263291]" />
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/employer/jobs/${job.id}`}
                    className="text-[13px] font-semibold text-[#1a1a1a] hover:text-[#263291] truncate leading-tight block transition-colors"
                  >
                    {job.title}
                  </Link>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="text-[11px] text-[#aaa]">{jobRef(job.id)}</span>
                    <span className="flex items-center gap-1 text-[11px] text-[#aaa]">
                      <MapPin className="w-3 h-3" /> {job.location}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-[#aaa]">
                      <Clock className="w-3 h-3" /> {job.job_type}
                    </span>
                  </div>
                </div>
              </div>

              <div><StatusBadge status={job.status} /></div>
              <div>
                <p className="text-[13px] text-[#555]">{job.created_at}</p>
                {job.deadline ? (
                  <p className="text-[11px] text-[#f97316] mt-0.5">Expires {fmtDeadline(job.deadline)}</p>
                ) : (
                  <p className="text-[11px] text-[#aaa] mt-0.5">No expiry</p>
                )}
              </div>
              <p className="text-[13px] text-[#555]">{job.vacancies}</p>
              <p className="text-[13px] text-[#555]">{job.applications > 0 ? job.applications : "—"}</p>

              <ActionMenu
                jobId={job.id}
                onDelete={handleDelete}
                deleteLoading={deleteLoading === job.id}
              />
            </div>
          ))
        )}
        </div>{/* end min-w wrapper */}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-[13px] text-[#888]">
            Page {safeP} of {totalPages}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safeP === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#e5e7eb] text-[#555] disabled:opacity-40 hover:bg-[#f3f4f6] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {pageNumbers.map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setPage(pg)}
                className={cn(
                  "w-8 h-8 flex items-center justify-center rounded-lg text-[13px] font-medium transition-colors cursor-pointer",
                  pg === safeP
                    ? "bg-[#263291] text-white"
                    : "border border-[#e5e7eb] text-[#555] hover:bg-[#f3f4f6]"
                )}
              >
                {pg}
              </button>
            ))}
            <button
              type="button"
              disabled={safeP === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#e5e7eb] text-[#555] disabled:opacity-40 hover:bg-[#f3f4f6] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
