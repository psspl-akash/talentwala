"use client";

import { useState, KeyboardEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  CalendarDays,
  Briefcase,
  LayoutGrid,
  Clock,
  MapPin,
  Users,
  Eye,
  Banknote,
  IndianRupee,
  Award,
  GraduationCap,
  Sparkles,
  AlignLeft,
  ChevronDown,
  Info,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CreditInfo } from "@/components/employer/CreditInfo";
import { v } from "@/lib/validators";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const getInputCls = (hasError?: boolean) => cn(
  "w-full px-4 py-3 text-[14px] text-[#1e293b] border rounded-xl outline-none transition-all duration-300 placeholder:text-[#94a3b8]",
  hasError
    ? "border-[#eb212d] bg-[#fef2f2] focus:border-[#eb212d] focus:ring-4 focus:ring-[#eb212d]/10"
    : "border-[#e2e8f0] bg-[#f8fafc] hover:bg-white focus:border-[#263291] focus:ring-4 focus:ring-[#263291]/10"
);

const labelCls = "block text-[13px] font-bold text-[#334155] mb-2 tracking-wide";
const req = <span className="text-[#eb212d] ml-1 font-bold">*</span>;

function Section({
  title,
  subtitle,
  icon: Icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: any;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-[#f1f5f9] p-6 md:p-8 hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.08)] transition-all duration-300 relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#263291] to-[#eb212d] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="flex items-start gap-4 mb-8 pb-5 border-b border-[#f1f5f9]">
        <div className="p-3 bg-gradient-to-br from-[#263291]/10 to-[#eb212d]/5 rounded-xl shadow-inner">
          <Icon className="w-6 h-6 text-[#263291]" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-[17px] font-bold text-[#0f172a] mb-1">{title}</h2>
          {subtitle && <p className="text-[13px] text-[#64748b]">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  icon: Icon,
  required,
  children,
  helperText,
  error,
}: any) {
  return (
    <div className="flex flex-col relative">
      <label className={labelCls}>
        {label} {required && req}
      </label>
      <div className="relative group">
        {Icon && (
          <Icon className={cn(
            "absolute left-3.5 top-[14px] w-4 h-4 transition-colors pointer-events-none z-10",
            error ? "text-[#eb212d]" : "text-[#94a3b8] group-focus-within:text-[#263291]"
          )} />
        )}
        {children}
        {children.type === "select" && (
          <ChevronDown className="absolute right-3.5 top-[14px] w-4 h-4 text-[#94a3b8] pointer-events-none" />
        )}
      </div>
      {error ? (
        <p className="mt-2 text-[12px] font-semibold text-[#eb212d] flex items-center gap-1.5 animate-in slide-in-from-top-1 error-text" role="alert">
          <AlertCircle className="w-3.5 h-3.5" /> {error}
        </p>
      ) : helperText ? (
        <p className="mt-2 text-[12px] text-[#64748b] flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0" /> {helperText}
        </p>
      ) : null}
    </div>
  );
}

// ─── Skills tags input ─────────────────────────────────────────────────────

function SkillsInput({ skills, onChange }: { skills: string[]; onChange: (s: string[]) => void }) {
  const [input, setInput] = useState("");
  function add(raw: string) {
    const t = raw.trim().replace(/,+$/, "").trim();
    if (t && !skills.includes(t)) onChange([...skills, t]);
    setInput("");
  }
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(input);
    } else if (e.key === "Backspace" && !input && skills.length > 0) onChange(skills.slice(0, -1));
  }
  return (
    <div
      className={cn(
        getInputCls(false),
        "flex flex-wrap gap-2 items-center cursor-text min-h-[52px] !py-2"
      )}
      onClick={() => document.getElementById("skill-input")?.focus()}
    >
      <Sparkles className="absolute left-3.5 top-[18px] w-4 h-4 text-[#94a3b8] pointer-events-none" />
      <div className="flex flex-wrap gap-2 pl-7 w-full">
        {skills.map((s, i) => (
          <span
            key={i}
            className="flex items-center gap-1.5 bg-[#263291] text-white text-[12px] font-medium px-3 py-1.5 rounded-lg shadow-sm animate-in zoom-in duration-200"
          >
            {s}
            <button
              type="button"
              onClick={() => onChange(skills.filter((_, j) => j !== i))}
              className="hover:text-[#ff8f8f] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
        <input
          id="skill-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          onBlur={() => {
            if (input.trim()) add(input);
          }}
          placeholder={
            skills.length === 0
              ? "e.g. React, Welding, AutoCAD (Press Enter)"
              : "Add more skills..."
          }
          className="flex-1 min-w-[180px] outline-none text-[14px] text-[#333] placeholder:text-[#94a3b8] bg-transparent py-1.5"
        />
      </div>
    </div>
  );
}

// ─── Duration picker ───────────────────────────────────────────────────────

const DURATION_OPTIONS = [
  { label: "15 Days", days: 15 },
  { label: "30 Days", days: 30 },
  { label: "60 Days", days: 60 },
  { label: "90 Days", days: 90 },
  { label: "No Expiry", days: 0 },
  { label: "Custom", days: -1 },
];

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function fmtDeadline(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

function DurationPicker({
  deadline,
  onChange,
}: {
  deadline: string;
  onChange: (d: string) => void;
}) {
  const [customMode, setCustomMode] = useState<boolean>(() => {
    if (!deadline) return false;
    const diff = Math.round((new Date(deadline + "T00:00:00").getTime() - Date.now()) / 86400000);
    return ![15, 30, 60, 90].some((d) => Math.abs(diff - d) <= 1);
  });

  const noExpiry = !deadline && !customMode;
  const activePreset = (() => {
    if (customMode || !deadline) return null;
    const diff = Math.round((new Date(deadline + "T00:00:00").getTime() - Date.now()) / 86400000);
    return [15, 30, 60, 90].find((d) => Math.abs(diff - d) <= 1) ?? null;
  })();

  function selectDays(days: number) {
    if (days === 0) {
      setCustomMode(false);
      onChange("");
      return;
    }
    if (days === -1) {
      setCustomMode(true);
      return;
    }
    setCustomMode(false);
    onChange(addDays(days));
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2.5">
        {DURATION_OPTIONS.map(({ label, days }) => {
          const isActive = days === 0 ? noExpiry : days === -1 ? customMode : activePreset === days;
          return (
            <button
              key={label}
              type="button"
              onClick={() => selectDays(days)}
              className={cn(
                "px-4 py-2 rounded-xl text-[13px] font-semibold border transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md",
                isActive
                  ? "bg-[#263291] text-white border-[#263291] ring-2 ring-[#263291]/20 ring-offset-1"
                  : "bg-white text-[#475569] border-[#e2e8f0] hover:border-[#263291] hover:text-[#263291]"
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {customMode && (
        <div className="mt-4 flex items-center gap-3 animate-in slide-in-from-top-2 duration-300">
          <label className="text-[13px] font-medium text-[#64748b] shrink-0">Select Date:</label>
          <input
            type="date"
            value={deadline}
            min={addDays(1)}
            onChange={(e) => onChange(e.target.value)}
            className="px-4 py-2 text-[14px] font-medium text-[#0f172a] border border-[#e2e8f0] rounded-xl outline-none focus:border-[#263291] focus:ring-4 focus:ring-[#263291]/10 bg-white cursor-pointer transition-all"
          />
        </div>
      )}

      <div className="mt-5 p-4 rounded-xl bg-gradient-to-r from-[#f8fafc] to-white border border-[#e2e8f0] flex items-center gap-3">
        <div className="p-2 bg-white rounded-lg shadow-sm border border-[#f1f5f9]">
          <CalendarDays className="w-5 h-5 text-[#263291]" />
        </div>
        <div>
          {deadline ? (
            <p className="text-[14px] text-[#334155]">
              Job will expire on <strong className="text-[#263291] font-bold">{fmtDeadline(deadline)}</strong>
            </p>
          ) : customMode ? (
            <p className="text-[14px] text-[#94a3b8] italic">Waiting for custom date selection...</p>
          ) : (
            <p className="text-[14px] text-[#334155]">
              <strong>No expiry.</strong> Listing stays active until closed manually.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Status toggle ─────────────────────────────────────────────────────────

function StatusToggle({ status, onChange }: { status: string; onChange: (s: string) => void }) {
  const isActive = status === "Active";
  return (
    <div
      onClick={() => onChange(isActive ? "Draft" : "Active")}
      className={cn(
        "flex items-center justify-between p-5 rounded-xl border-2 transition-all duration-300 cursor-pointer select-none",
        isActive
          ? "border-[#263291]/30 bg-[#263291]/5 shadow-[0_4px_14px_0_rgba(38,50,145,0.1)]"
          : "border-[#e2e8f0] bg-white hover:border-[#94a3b8]"
      )}
    >
      <div className="flex items-center gap-4">
        <div className={cn("p-2.5 rounded-full", isActive ? "bg-[#263291] text-white shadow-md" : "bg-[#f1f5f9] text-[#94a3b8]")}>
          {isActive ? <Eye className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
        </div>
        <div>
          <h3 className={cn("text-[15px] font-bold", isActive ? "text-[#263291]" : "text-[#64748b]")}>
            {isActive ? "Active (Visible)" : "Saved as Draft"}
          </h3>
          <p className="text-[13px] text-[#64748b] mt-0.5">
            {isActive
              ? "Candidates will be able to see and apply to this job instantly."
              : "This job won't be visible to candidates until you publish it."}
          </p>
        </div>
      </div>
      <div className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-300 ease-in-out">
        <div className={cn("absolute inset-0 rounded-full transition-colors", isActive ? "bg-[#263291]" : "bg-[#cbd5e1]")} />
        <span
          className={cn(
            "inline-block h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ease-in-out z-10",
            isActive ? "translate-x-6" : "translate-x-1"
          )}
        />
      </div>
    </div>
  );
}

// ─── Form data ─────────────────────────────────────────────────────────────

interface FormData {
  title: string;
  category: string;
  location: string;
  jobType: string;
  vacancies: string;
  experience: string;
  education: string;
  salaryType: string;
  salaryMin: string;
  salaryMax: string;
  description: string;
}

// ─── Page ──────────────────────────────────────────────────────────────────

export default function PostJobPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormData>({
    title: "",
    category: "",
    location: "",
    jobType: "",
    vacancies: "1",
    experience: "",
    education: "",
    salaryType: "Monthly",
    salaryMin: "",
    salaryMax: "",
    description: "",
  });
  const [skills, setSkills] = useState<string[]>([]);
  const [deadline, setDeadline] = useState<string>(addDays(30)); // default 30 days
  const [status, setStatus] = useState<string>("Active");

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");

  // AI generation state
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiGenerated, setAiGenerated] = useState(false);
  const [aiError, setAiError] = useState("");
  const [showReplaceConfirm, setShowReplaceConfirm] = useState(false);

  function set(f: keyof FormData, v: string) {
    setForm((p) => ({ ...p, [f]: v }));
    // Clear field error on change
    if (errors[f]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[f];
        return next;
      });
    }
  }

  async function generateDescription(forceReplace = false) {
    if (!form.title.trim()) return;

    // Ask before overwriting existing content
    if (form.description.trim() && !forceReplace) {
      setShowReplaceConfirm(true);
      return;
    }

    setShowReplaceConfirm(false);
    setAiGenerating(true);
    setAiGenerated(false);
    setAiError("");
    set("description", "");

    const token = localStorage.getItem("tw_token");
    if (!token) { setAiGenerating(false); return; }

    try {
      const res = await fetch(`${API_BASE}/api/ai/generate-job-description/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: form.title.trim(),
          category: form.category.trim(),
          experience: form.experience,
          location: form.location.trim(),
          job_type: form.jobType,
          salary_min: form.salaryMin,
          salary_max: form.salaryMax,
          salary_type: form.salaryType,
          skills: skills.join(", "),
        }),
      });

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => ({})) as { detail?: string };
        throw new Error(errData.detail ?? "AI generation failed. Please try again.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";
      let streamDone = false;

      while (!streamDone) {
        const { done: readerDone, value } = await reader.read();
        if (readerDone) break;
        const lines = decoder.decode(value, { stream: true }).split("\n");
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (!raw || raw === "[DONE]") { streamDone = true; break; }
          let parsed: { text?: string; error?: string };
          try { parsed = JSON.parse(raw); } catch { continue; }
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.text) {
            accumulated += parsed.text;
            set("description", accumulated);
          }
        }
      }

      setAiGenerated(true);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Generation failed. Please try again.");
      set("description", "");
    } finally {
      setAiGenerating(false);
    }
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    newErrors.title = v.minLen(form.title, 3, "Job title");
    newErrors.location = v.required(form.location, "Location");
    newErrors.jobType = v.required(form.jobType, "Job type");
    newErrors.description = v.description(form.description, "Description", 30);
    newErrors.vacancies = v.positiveInt(form.vacancies, "Vacancies", 1, 999);
    newErrors.salaryMin = v.salary(form.salaryMin, "Min salary");
    newErrors.salaryMax = v.salary(form.salaryMax, "Max salary");

    // Cross-field salary check
    if (!newErrors.salaryMin && !newErrors.salaryMax && form.salaryMin && form.salaryMax) {
      if (Number(form.salaryMin) >= Number(form.salaryMax)) {
        newErrors.salaryMax = "Max salary must be greater than min salary.";
      }
    }

    // Remove empty strings so only real errors remain
    const filtered = Object.fromEntries(Object.entries(newErrors).filter(([, val]) => val !== ""));
    setErrors(filtered);
    return Object.keys(filtered).length === 0;
  }

  async function submit() {
    setGlobalError("");
    if (!validate()) {
      // Small delay to allow react to render the error states
      setTimeout(() => {
        const firstError = document.querySelector('.error-text');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 50);
      return;
    }

    const token = localStorage.getItem("tw_token");
    if (!token) {
      router.replace("/login");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/employer/job`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: form.title.trim(),
          category: form.category,
          location: form.location.trim(),
          job_type: form.jobType,
          vacancies: parseInt(form.vacancies) || 1,
          experience: form.experience,
          education: form.education,
          salary_type: form.salaryType,
          salary_min: form.salaryMin.trim(),
          salary_max: form.salaryMax.trim(),
          skills: skills.join(", "),
          description: form.description.trim(),
          status,
          deadline: deadline || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGlobalError(data.detail ?? "Failed to post job.");
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        router.push("/employer/all-jobs");
      }
    } catch {
      setGlobalError("Cannot reach the server. Make sure the backend is running.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-[900px] mx-auto pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#263291]/10 text-[#263291] text-[12px] font-bold rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Post a new role
          </div>
          <h1 className="text-[28px] md:text-[32px] font-extrabold text-[#0f172a] tracking-tight leading-tight">
            Create Job Listing
          </h1>
          <p className="text-[15px] text-[#64748b] mt-1.5 max-w-lg">
            Reach top talent by providing clear, detailed, and engaging information about the role.
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/employer/all-jobs")}
          className="text-[14px] font-medium text-[#64748b] hover:text-[#263291] transition-colors cursor-pointer bg-white px-4 py-2 rounded-lg border border-[#e2e8f0] shadow-sm hover:shadow"
        >
          Cancel &amp; Go Back
        </button>
      </div>

      {globalError && (
        <div className="mb-8 bg-red-50/80 border-l-4 border-[#eb212d] text-[#eb212d] p-5 rounded-r-xl shadow-sm animate-in slide-in-from-top-4 duration-300">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <h3 className="font-bold text-[14px]">Action required</h3>
              <p className="text-[13px] mt-1">{globalError}</p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-8">
        {/* Overview */}
        <Section title="Job Overview" subtitle="The basic details about the position." icon={Briefcase}>
          <div className="mb-6">
            <Field label="Job Title" icon={Briefcase} required error={errors.title}>
              <input
                type="text"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Senior Mechanical Engineer"
                className={cn(getInputCls(!!errors.title), "pl-10 text-[15px] font-medium")}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Field label="Job Category" icon={LayoutGrid} error={errors.category}>
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                className={cn(getInputCls(!!errors.category), "pl-10 pr-10 cursor-pointer appearance-none")}
              >
                <option value="">Select category</option>
                <option>Engineering</option>
                <option>Production &amp; Manufacturing</option>
                <option>Operations</option>
                <option>Quality Control</option>
                <option>Maintenance &amp; Repair</option>
                <option>Logistics &amp; Supply Chain</option>
                <option>Sales &amp; Marketing</option>
                <option>Human Resources</option>
                <option>Finance &amp; Accounts</option>
                <option>IT &amp; Software</option>
                <option>Administration</option>
                <option>Other</option>
              </select>
            </Field>

            <Field label="Job Type" icon={Clock} required error={errors.jobType}>
              <select
                value={form.jobType}
                onChange={(e) => set("jobType", e.target.value)}
                className={cn(getInputCls(!!errors.jobType), "pl-10 pr-10 cursor-pointer appearance-none")}
              >
                <option value="">Select job type</option>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
                <option>Freelance</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Location" icon={MapPin} required error={errors.location} helperText="Where will the candidate work from?">
              <input
                type="text"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="e.g. Ahmedabad, Gujarat"
                className={cn(getInputCls(!!errors.location), "pl-10")}
              />
            </Field>

            <Field label="Number of Vacancies" icon={Users} error={errors.vacancies} helperText="How many candidates do you need?">
              <input
                type="number"
                min={1}
                value={form.vacancies}
                onChange={(e) => set("vacancies", e.target.value)}
                className={cn(getInputCls(!!errors.vacancies), "pl-10")}
              />
            </Field>
          </div>
        </Section>

        {/* Requirements */}
        <Section title="Candidate Requirements" subtitle="Set the bar for who can apply." icon={Award}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Experience Required" icon={Briefcase}>
              <select
                value={form.experience}
                onChange={(e) => set("experience", e.target.value)}
                className={cn(getInputCls(), "pl-10 pr-10 cursor-pointer appearance-none")}
              >
                <option value="">Any experience</option>
                <option>Fresher (0 years)</option>
                <option>0–1 year</option>
                <option>1–3 years</option>
                <option>3–5 years</option>
                <option>5–8 years</option>
                <option>8–10 years</option>
                <option>10+ years</option>
              </select>
            </Field>

            <Field label="Minimum Education" icon={GraduationCap}>
              <select
                value={form.education}
                onChange={(e) => set("education", e.target.value)}
                className={cn(getInputCls(), "pl-10 pr-10 cursor-pointer appearance-none")}
              >
                <option value="">Any qualification</option>
                <option>10th Pass</option>
                <option>12th Pass</option>
                <option>ITI / Vocational</option>
                <option>Diploma</option>
                <option>Any Graduate</option>
                <option>B.Tech / B.E.</option>
                <option>MBA / PGDM</option>
                <option>Post Graduate</option>
              </select>
            </Field>
          </div>
        </Section>

        {/* Compensation */}
        <Section title="Compensation & Benefits" subtitle="What will the candidate earn?" icon={Banknote}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Field label="Salary Type" icon={Banknote}>
              <select
                value={form.salaryType}
                onChange={(e) => set("salaryType", e.target.value)}
                className={cn(getInputCls(), "pl-10 pr-10 cursor-pointer appearance-none")}
              >
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly (CTC)</option>
                <option value="Hourly">Per Hour</option>
                <option value="Per Day">Per Day</option>
              </select>
            </Field>

            <Field label="Min Salary (₹)" icon={IndianRupee} error={errors.salaryMin}>
              <input
                type="text"
                value={form.salaryMin}
                onChange={(e) => set("salaryMin", e.target.value)}
                placeholder="e.g. 20000"
                className={cn(getInputCls(!!errors.salaryMin), "pl-10")}
              />
            </Field>

            <Field label="Max Salary (₹)" icon={IndianRupee} error={errors.salaryMax}>
              <input
                type="text"
                value={form.salaryMax}
                onChange={(e) => set("salaryMax", e.target.value)}
                placeholder="e.g. 50000"
                className={cn(getInputCls(!!errors.salaryMax), "pl-10")}
              />
            </Field>
          </div>
          <div className="mt-4 flex items-center gap-2 p-3 bg-blue-50/50 rounded-lg border border-blue-100">
            <Info className="w-4 h-4 text-blue-500" />
            <p className="text-[12px] text-blue-700">Leave minimum and maximum amounts blank to display <strong>&ldquo;Salary Not Disclosed&rdquo;</strong> to candidates.</p>
          </div>
        </Section>

        {/* Skills & Description */}
        <Section title="Skills & Description" subtitle="Tell candidates exactly what the role entails." icon={AlignLeft}>
          <div className="mb-6">
            <Field label="Key Skills" helperText="Specific tools, software, or machinery they need to know.">
              <SkillsInput skills={skills} onChange={setSkills} />
            </Field>
          </div>
          {/* ── Job Description with AI Generator ── */}
          <div>
            {/* Label row with Generate button */}
            <div className="flex items-center justify-between mb-2">
              <label className={labelCls}>
                Job Description <span className="text-[#eb212d] ml-1 font-bold">*</span>
              </label>
              <button
                type="button"
                onClick={() => generateDescription(false)}
                disabled={!form.title.trim() || aiGenerating}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all duration-200",
                  aiGenerated
                    ? "bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100"
                    : "bg-gradient-to-r from-[#263291] to-[#4f46e5] text-white shadow-sm hover:shadow-md hover:from-[#1e2878] hover:to-[#3730a3]",
                  (!form.title.trim() || aiGenerating) && "opacity-50 cursor-not-allowed"
                )}
                title={!form.title.trim() ? "Enter a job title first" : "Generate description with AI"}
              >
                {aiGenerating ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating…</>
                ) : (
                  <><Sparkles className="w-3.5 h-3.5" /> {aiGenerated ? "Regenerate" : "Generate with AI"}</>
                )}
              </button>
            </div>

            {/* Inline replace confirmation */}
            {showReplaceConfirm && (
              <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 mb-3 text-[13px] text-amber-800 animate-in slide-in-from-top-2 duration-200">
                <Info className="w-4 h-4 shrink-0 text-amber-600" />
                <span className="flex-1">This will replace your existing description.</span>
                <button type="button" onClick={() => generateDescription(true)} className="font-bold underline hover:no-underline">Replace</button>
                <button type="button" onClick={() => setShowReplaceConfirm(false)} className="ml-2 text-amber-600 hover:text-amber-800">Cancel</button>
              </div>
            )}

            {/* Textarea */}
            <div className="relative group">
              <AlignLeft className={cn(
                "absolute left-3.5 top-[18px] w-4 h-4 pointer-events-none transition-colors",
                errors.description ? "text-[#eb212d]" : "text-[#94a3b8]"
              )} />
              <textarea
                value={form.description}
                onChange={(e) => { set("description", e.target.value); setAiGenerated(false); }}
                placeholder={aiGenerating ? "AI is writing your job description…" : "Describe the day-to-day responsibilities, team structure, and requirements…"}
                className={cn(getInputCls(!!errors.description), "pl-10 py-4 resize-vertical min-h-[220px] leading-relaxed text-[14px]")}
              />
              {/* Live typing indicator */}
              {aiGenerating && (
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#263291] bg-[#eef0fb] px-2.5 py-1 rounded-full shadow-sm">
                  <Loader2 className="w-3 h-3 animate-spin" /> AI writing…
                </div>
              )}
            </div>

            {/* Helpers */}
            {errors.description ? (
              <p className="mt-2 text-[12px] font-semibold text-[#eb212d] flex items-center gap-1.5 animate-in slide-in-from-top-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.description}
              </p>
            ) : (
              <p className="mt-2 text-[12px] text-[#64748b] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0" /> {form.description.length} characters written.
              </p>
            )}
            {aiGenerated && !aiGenerating && (
              <p className="mt-1.5 text-[12px] font-semibold text-purple-600 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> AI-generated — review and edit before posting.
              </p>
            )}
            {aiError && (
              <p className="mt-1.5 text-[12px] font-semibold text-red-600 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" /> {aiError}
              </p>
            )}
          </div>
        </Section>

        {/* Duration & Visibility */}
        <Section title="Duration & Visibility" subtitle="Control when and how your job is seen." icon={Eye}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            <div>
              <label className={labelCls}>Job Post Duration</label>
              <p className="text-[13px] text-[#64748b] mb-4 leading-relaxed">
                Choose how long this listing stays active. You can always close it early or extend it later.
              </p>
              <DurationPicker deadline={deadline} onChange={setDeadline} />
            </div>
            <div className="lg:border-l lg:border-[#f1f5f9] lg:pl-12">
              <label className={labelCls}>Visibility Status</label>
              <p className="text-[13px] text-[#64748b] mb-4 leading-relaxed">
                Want to save your progress and publish later? Switch to draft mode.
              </p>
              <StatusToggle status={status} onChange={setStatus} />
            </div>
          </div>
        </Section>

      </div>

      {/* Sticky Bottom Actions bar */}
      <div className="fixed w-[calc(100%-220px)] left-[220px] bottom-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-t border-[#e2e8f0] p-4 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
        <div className="max-w-[900px] mx-auto flex items-center justify-between">
          <div className="hidden sm:block">
            <p className="text-[14px] font-bold text-[#0f172a] truncate max-w-xs">{form.title || "New Job Listing"}</p>
            <p className="text-[12px] text-[#64748b]">{status === "Active" ? "Ready to publish to candidates." : "Saving as a private draft."}</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <CreditInfo cost={300} action="post this job" className="w-full mb-2" />
            <button
              type="button"
              onClick={() => router.push("/employer/all-jobs")}
              disabled={submitting}
              className="flex-1 sm:flex-none px-6 py-3 text-[14px] font-bold text-[#475569] bg-[#f1f5f9] hover:bg-[#e2e8f0] rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="flex-1 sm:flex-none px-8 py-3 text-[14px] font-bold text-white bg-gradient-to-r from-[#263291] to-[#3644b5] hover:from-[#1e287a] hover:to-[#263291] rounded-xl shadow-[0_4px_14px_0_rgba(38,50,145,0.25)] hover:shadow-[0_6px_20px_rgba(38,50,145,0.23)] transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                "Processing..."
              ) : status === "Active" ? (
                <>
                  <CheckCircle2 className="w-5 h-5" /> Publish Job
                </>
              ) : (
                "Save as Draft"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
