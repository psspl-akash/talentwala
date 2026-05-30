"use client";

import { useState, useEffect, KeyboardEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, X, CalendarDays, Sparkles, Loader2, Info, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { CreditInfo } from "@/components/employer/CreditInfo";
import { v } from "@/lib/validators";
import { ErrorText, inputBorderCls } from "@/components/ui/ErrorText";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const inputCls =
  "w-full px-3 py-2.5 text-[14px] text-[#333] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] focus:ring-2 focus:ring-[#263291]/10 bg-white placeholder:text-[#bbb] transition-colors";
const labelCls = "block text-[13px] font-medium text-[#444] mb-1.5";
const req = <span className="text-[#eb212d] ml-0.5">*</span>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] p-6">
      <h2 className="text-[15px] font-semibold text-[#1a1a1a] mb-5 pb-3 border-b border-[#f5f5f5]">
        {title}
      </h2>
      {children}
    </div>
  );
}

function SkillsInput({ skills, onChange }: { skills: string[]; onChange: (s: string[]) => void }) {
  const [input, setInput] = useState("");

  function add(raw: string) {
    const t = raw.trim().replace(/,+$/, "").trim();
    if (t && !skills.includes(t)) onChange([...skills, t]);
    setInput("");
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(input); }
    else if (e.key === "Backspace" && !input && skills.length > 0) onChange(skills.slice(0, -1));
  }

  return (
    <div
      className={cn(
        "flex flex-wrap gap-2 px-3 py-2 border border-[#e5e7eb] rounded-lg bg-white min-h-[46px] cursor-text",
        "focus-within:border-[#263291] focus-within:ring-2 focus-within:ring-[#263291]/10 transition-colors"
      )}
      onClick={() => document.getElementById("skill-edit-input")?.focus()}
    >
      {skills.map((s, i) => (
        <span key={i} className="flex items-center gap-1 bg-[#eef0fb] text-[#263291] text-[12px] font-medium px-2.5 py-1 rounded-full">
          {s}
          <button type="button" onClick={() => onChange(skills.filter((_, j) => j !== i))} className="hover:text-[#eb212d] cursor-pointer">
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      <input
        id="skill-edit-input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={onKey}
        onBlur={() => { if (input.trim()) add(input); }}
        placeholder={skills.length === 0 ? "Type a skill and press Enter" : "Add more…"}
        className="flex-1 min-w-[140px] outline-none text-[14px] text-[#333] placeholder:text-[#bbb] bg-transparent"
      />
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
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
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
    if (days === 0) { setCustomMode(false); onChange(""); return; }
    if (days === -1) { setCustomMode(true); return; }
    setCustomMode(false);
    onChange(addDays(days));
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {DURATION_OPTIONS.map(({ label, days }) => {
          const isActive =
            days === 0 ? noExpiry :
            days === -1 ? customMode :
            activePreset === days;
          return (
            <button
              key={label}
              type="button"
              onClick={() => selectDays(days)}
              className={cn(
                "px-4 py-1.5 rounded-full text-[13px] font-medium border transition-colors cursor-pointer",
                isActive
                  ? "bg-[#263291] text-white border-[#263291]"
                  : "bg-white text-[#555] border-[#e5e7eb] hover:border-[#263291] hover:text-[#263291]"
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {customMode && (
        <div className="mt-3 flex items-center gap-3">
          <label className="text-[13px] text-[#666] shrink-0">Custom date:</label>
          <input
            type="date"
            value={deadline}
            min={addDays(1)}
            onChange={(e) => onChange(e.target.value)}
            className="px-3 py-1.5 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white cursor-pointer"
          />
        </div>
      )}

      {deadline ? (
        <p className="mt-2 flex items-center gap-1.5 text-[13px] text-[#666]">
          <CalendarDays className="w-4 h-4 text-[#263291]" />
          Expires on <strong className="text-[#263291]">{fmtDeadline(deadline)}</strong>
        </p>
      ) : customMode ? (
        <p className="mt-2 text-[13px] text-[#999]">Pick a date above.</p>
      ) : (
        <p className="mt-2 text-[13px] text-[#999]">No expiry — listing stays active until closed manually.</p>
      )}
    </div>
  );
}

// ─── Form data ─────────────────────────────────────────────────────────────

interface FormData {
  title: string; category: string; location: string; jobType: string;
  vacancies: string; experience: string; education: string;
  salaryType: string; salaryMin: string; salaryMax: string;
  description: string; status: string;
}

export default function EditJobPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [form, setForm] = useState<FormData>({
    title: "", category: "", location: "", jobType: "", vacancies: "1",
    experience: "", education: "", salaryType: "Monthly",
    salaryMin: "", salaryMax: "", description: "", status: "Draft",
  });
  const [skills, setSkills] = useState<string[]>([]);
  const [deadline, setDeadline] = useState<string>("");
  const [loadError, setLoadError] = useState("");
  const [loadingPage, setLoadingPage] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // AI generation state
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiGenerated, setAiGenerated] = useState(false);
  const [aiError, setAiError] = useState("");
  const [showReplaceConfirm, setShowReplaceConfirm] = useState(false);

  function set(field: keyof FormData, value: string) {
    setForm((p) => ({ ...p, [field]: value }));
    // Clear field error on change
    if (fieldErrors[field]) {
      setFieldErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
    }
  }

  async function generateDescription(forceReplace = false) {
    if (!form.title.trim()) return;
    if (form.description.trim() && !forceReplace) { setShowReplaceConfirm(true); return; }
    setShowReplaceConfirm(false);
    setAiGenerating(true); setAiGenerated(false); setAiError("");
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
        throw new Error(errData.detail ?? "AI generation failed.");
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
          if (parsed.text) { accumulated += parsed.text; set("description", accumulated); }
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

  useEffect(() => {
    async function load() {
      const token = localStorage.getItem("tw_token");
      if (!token) { router.replace("/login"); return; }
      try {
        const res = await fetch(`${API_BASE}/api/employer/jobs/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 404) { setLoadError("Job not found."); return; }
        if (!res.ok) { setLoadError("Failed to load job."); return; }
        const job = await res.json();
        setForm({
          title: job.title ?? "",
          category: job.category ?? "",
          location: job.location ?? "",
          jobType: job.job_type ?? "",
          vacancies: String(job.vacancies ?? 1),
          experience: job.experience ?? "",
          education: job.education ?? "",
          salaryType: job.salary_type ?? "Monthly",
          salaryMin: job.salary_min ?? "",
          salaryMax: job.salary_max ?? "",
          description: job.description ?? "",
          status: job.status ?? "Draft",
        });
        if (job.skills) {
          setSkills(job.skills.split(",").map((s: string) => s.trim()).filter(Boolean));
        }
        setDeadline(job.deadline ?? "");
      } catch {
        setLoadError("Cannot reach the server.");
      } finally {
        setLoadingPage(false);
      }
    }
    load();
  }, [id, router]);

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    const titleErr = v.minLen(form.title, 3, "Job title");
    if (titleErr) newErrors.title = titleErr;
    const locationErr = v.required(form.location, "Location");
    if (locationErr) newErrors.location = locationErr;
    const jobTypeErr = v.required(form.jobType, "Job type");
    if (jobTypeErr) newErrors.jobType = jobTypeErr;
    const descErr = v.description(form.description, "Description", 30);
    if (descErr) newErrors.description = descErr;
    const vacanciesErr = v.positiveInt(form.vacancies, "Vacancies", 1, 999);
    if (vacanciesErr) newErrors.vacancies = vacanciesErr;
    const salaryMinErr = v.salary(form.salaryMin, "Min salary");
    if (salaryMinErr) newErrors.salaryMin = salaryMinErr;
    const salaryMaxErr = v.salary(form.salaryMax, "Max salary");
    if (salaryMaxErr) newErrors.salaryMax = salaryMaxErr;
    if (!newErrors.salaryMin && !newErrors.salaryMax && form.salaryMin && form.salaryMax) {
      if (Number(form.salaryMin) >= Number(form.salaryMax)) {
        newErrors.salaryMax = "Max salary must be greater than min salary.";
      }
    }
    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function submit() {
    setError("");
    if (!validate()) { return; }
    const token = localStorage.getItem("tw_token");
    if (!token) { router.replace("/login"); return; }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/employer/jobs/${id}`, {
        method: "PUT",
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
          status: form.status,
          deadline: deadline || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail ?? "Failed to update job.");
      } else {
        router.push(`/employer/jobs/${id}`);
      }
    } catch {
      setError("Cannot reach the server. Make sure the FastAPI backend is running on port 8000.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingPage) {
    return <div className="flex items-center justify-center py-20 text-[14px] text-[#999]">Loading job…</div>;
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <p className="text-[14px] text-[#555]">{loadError}</p>
        <button onClick={() => router.push("/employer/all-jobs")} className="mt-3 text-[13px] text-[#263291] hover:underline cursor-pointer">
          ← Back to All Jobs
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[860px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[13px] text-[#666] hover:text-[#263291] transition-colors mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-[20px] font-bold text-[#1a1a1a]">Edit Job</h1>
          <p className="text-[13px] text-[#888] mt-0.5 truncate max-w-[500px]">{form.title}</p>
        </div>
        {/* Status select */}
        <div className="shrink-0">
          <select
            value={form.status}
            onChange={(e) => set("status", e.target.value)}
            className="text-[13px] border border-[#e5e7eb] rounded-lg px-3 py-2 outline-none bg-white cursor-pointer focus:border-[#263291]"
          >
            <option value="Draft">Draft</option>
            <option value="Active">Active</option>
            <option value="Paused">Paused</option>
            <option value="Closed">Closed</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      <div className="space-y-5">
        {/* Section 1: Overview */}
        <Section title="Job Overview">
          <div className="mb-4">
            <label className={labelCls}>Job Title {req}</label>
            <input type="text" value={form.title} onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Senior Mechanical Engineer"
              className={cn(inputCls, inputBorderCls(!!fieldErrors.title))} />
            <ErrorText msg={fieldErrors.title} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className={labelCls}>Job Category</label>
              <select value={form.category} onChange={(e) => set("category", e.target.value)} className={cn(inputCls, "cursor-pointer")}>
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
            </div>
            <div>
              <label className={labelCls}>Job Type {req}</label>
              <select value={form.jobType} onChange={(e) => set("jobType", e.target.value)}
                className={cn(inputCls, inputBorderCls(!!fieldErrors.jobType), "cursor-pointer")}>
                <option value="">Select job type</option>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
                <option>Freelance</option>
              </select>
              <ErrorText msg={fieldErrors.jobType} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Job Location {req}</label>
              <input type="text" value={form.location} onChange={(e) => set("location", e.target.value)}
                placeholder="e.g. Ahmedabad, Gujarat"
                className={cn(inputCls, inputBorderCls(!!fieldErrors.location))} />
              <ErrorText msg={fieldErrors.location} />
            </div>
            <div>
              <label className={labelCls}>Number of Vacancies</label>
              <input type="number" min={1} value={form.vacancies} onChange={(e) => set("vacancies", e.target.value)}
                className={cn(inputCls, inputBorderCls(!!fieldErrors.vacancies))} />
              <ErrorText msg={fieldErrors.vacancies} />
            </div>
          </div>
        </Section>

        {/* Section 2: Post Duration */}
        <Section title="Post Duration">
          <label className={labelCls}>Job Post Duration</label>
          <p className="text-[12px] text-[#999] mb-3">How long should this job remain visible to candidates?</p>
          <DurationPicker deadline={deadline} onChange={setDeadline} />
        </Section>

        {/* Section 3: Compensation */}
        <Section title="Compensation">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Salary Type</label>
              <select value={form.salaryType} onChange={(e) => set("salaryType", e.target.value)} className={cn(inputCls, "cursor-pointer")}>
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly (CTC)</option>
                <option value="Hourly">Per Hour</option>
                <option value="Per Day">Per Day</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Minimum Salary (₹)</label>
              <input type="text" value={form.salaryMin} onChange={(e) => set("salaryMin", e.target.value)} placeholder="e.g. 20000"
                className={cn(inputCls, inputBorderCls(!!fieldErrors.salaryMin))} />
              <ErrorText msg={fieldErrors.salaryMin} />
            </div>
            <div>
              <label className={labelCls}>Maximum Salary (₹)</label>
              <input type="text" value={form.salaryMax} onChange={(e) => set("salaryMax", e.target.value)} placeholder="e.g. 50000"
                className={cn(inputCls, inputBorderCls(!!fieldErrors.salaryMax))} />
              <ErrorText msg={fieldErrors.salaryMax} />
            </div>
          </div>
        </Section>

        {/* Section 4: Requirements */}
        <Section title="Candidate Requirements">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Experience Required</label>
              <select value={form.experience} onChange={(e) => set("experience", e.target.value)} className={cn(inputCls, "cursor-pointer")}>
                <option value="">Any experience</option>
                <option>Fresher (0 years)</option>
                <option>0–1 year</option>
                <option>1–3 years</option>
                <option>3–5 years</option>
                <option>5–8 years</option>
                <option>8–10 years</option>
                <option>10+ years</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Minimum Education</label>
              <select value={form.education} onChange={(e) => set("education", e.target.value)} className={cn(inputCls, "cursor-pointer")}>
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
            </div>
          </div>
        </Section>

        {/* Section 5: Skills & Description */}
        <Section title="Skills & Description">
          <div className="mb-5">
            <label className={labelCls}>
              Key Skills <span className="text-[#999] font-normal ml-1">(Enter or comma to add)</span>
            </label>
            <SkillsInput skills={skills} onChange={setSkills} />
          </div>
          {/* ── Job Description with AI Generator ── */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelCls}>Job Description {req}</label>
              <button
                type="button"
                onClick={() => generateDescription(false)}
                disabled={!form.title.trim() || aiGenerating}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all duration-200",
                  aiGenerated
                    ? "bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100"
                    : "bg-gradient-to-r from-[#263291] to-[#4f46e5] text-white shadow-sm hover:shadow-md",
                  (!form.title.trim() || aiGenerating) && "opacity-50 cursor-not-allowed"
                )}
                title={!form.title.trim() ? "Enter a job title first" : "Generate description with AI"}
              >
                {aiGenerating
                  ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating…</>
                  : <><Sparkles className="w-3.5 h-3.5" /> {aiGenerated ? "Regenerate" : "Generate with AI"}</>}
              </button>
            </div>

            {showReplaceConfirm && (
              <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 mb-2 text-[12px] text-amber-800">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span className="flex-1">This will replace your existing description.</span>
                <button type="button" onClick={() => generateDescription(true)} className="font-bold underline">Replace</button>
                <button type="button" onClick={() => setShowReplaceConfirm(false)} className="ml-2">Cancel</button>
              </div>
            )}

            <div className="relative">
              <textarea
                value={form.description}
                onChange={(e) => { set("description", e.target.value); setAiGenerated(false); }}
                rows={8}
                placeholder={aiGenerating ? "AI is writing your job description…" : "Describe the role, responsibilities, and requirements…"}
                className={cn(inputCls, inputBorderCls(!!fieldErrors.description), "resize-vertical min-h-[160px] leading-relaxed")}
              />
              {aiGenerating && (
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#263291] bg-[#eef0fb] px-2.5 py-1 rounded-full">
                  <Loader2 className="w-3 h-3 animate-spin" /> AI writing…
                </div>
              )}
            </div>

            <p className="text-[12px] text-[#999] mt-1 flex items-center gap-1">
              <Info className="w-3 h-3" /> {form.description.length} characters
            </p>
            <ErrorText msg={fieldErrors.description} />
            {aiGenerated && !aiGenerating && (
              <p className="mt-1 text-[12px] font-semibold text-purple-600 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> AI-generated — review and edit before saving.
              </p>
            )}
            {aiError && (
              <p className="mt-1 text-[12px] font-semibold text-red-600 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" /> {aiError}
              </p>
            )}
          </div>
        </Section>

        {error && (
          <div className="bg-red-50 border border-red-200 text-[#eb212d] text-[13px] rounded-xl px-5 py-4">
            {error}
          </div>
        )}

        {/* Actions */}
        <CreditInfo cost={150} action="save these changes" className="mb-3" />
        <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] p-5 flex items-center gap-3">
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="flex items-center gap-2 bg-[#eb212d] text-white text-[14px] font-semibold px-6 py-2.5 rounded-lg hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Saving…" : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            disabled={submitting}
            className="text-[14px] text-[#999] hover:text-[#555] transition-colors ml-auto cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
