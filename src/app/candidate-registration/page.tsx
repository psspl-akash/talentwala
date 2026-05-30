"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  Settings,
  Upload,
  Check,
  X,
  ChevronDown,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { v } from "@/lib/validators";
import { ErrorText, inputBorderCls } from "@/components/ui/ErrorText";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ── Style helpers ─────────────────────────────────────────────────────────────
const inputCls =
  "w-full px-4 py-3 border border-[#ddd] rounded-[8px] focus:outline-none focus:border-[#263291] text-[14px]";
const labelCls = "text-[13px] font-medium text-[#333] mb-1 block";
const pillSel = "bg-[#263291] text-white border-[#263291]";
const pillUnsel = "border border-[#ddd] text-[#555] hover:border-[#263291]";

// ── Department icons for left panel ──────────────────────────────────────────
const DEPT_ICONS = [
  "Maintenance", "Finance", "Purchase", "Sales",
  "Quality", "Automation", "Production", "Marketing",
];

// ── Multi-select tag input ────────────────────────────────────────────────────
interface TagInputProps {
  label: string;
  tags: string[];
  onAdd: (v: string) => void;
  onRemove: (v: string) => void;
  options: string[];
  placeholder?: string;
}

function TagInput({ label, tags, onAdd, onRemove, options, placeholder }: TagInputProps) {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = options.filter(
    (o) => !tags.includes(o) && o.toLowerCase().includes(input.toLowerCase())
  );

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if ((e.key === "Enter" || e.key === ",") && input.trim()) {
      e.preventDefault();
      const val = input.replace(/,$/, "").trim();
      if (val && !tags.includes(val)) onAdd(val);
      setInput("");
    }
    if (e.key === "Backspace" && !input && tags.length > 0) {
      onRemove(tags[tags.length - 1]);
    }
  }

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div ref={containerRef} className="relative">
        <div
          className="min-h-[44px] w-full px-3 py-2 border border-[#ddd] rounded-[8px] focus-within:border-[#263291] flex flex-wrap gap-1.5 cursor-text"
          onClick={() => { setOpen(true); }}
        >
          {tags.map((t) => (
            <span
              key={t}
              className="flex items-center gap-1 bg-[#f0f3ff] text-[#263291] text-[12px] px-2 py-0.5 rounded-full"
            >
              {t}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onRemove(t); }}
                className="hover:text-red-500"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <input
            type="text"
            value={input}
            onChange={(e) => { setInput(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKey}
            placeholder={tags.length === 0 ? (placeholder ?? "Type and press Enter…") : ""}
            className="flex-1 min-w-[120px] outline-none text-[13px] bg-transparent"
          />
        </div>
        {open && filtered.length > 0 && (
          <div className="absolute z-10 mt-1 w-full bg-white border border-[#ddd] rounded-[8px] shadow-lg max-h-[200px] overflow-y-auto">
            {filtered.map((o) => (
              <button
                key={o}
                type="button"
                className="w-full text-left px-4 py-2 text-[13px] text-[#333] hover:bg-[#f0f3ff] hover:text-[#263291]"
                onMouseDown={(e) => { e.preventDefault(); onAdd(o); setInput(""); }}
              >
                {o}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Right panel wrapper (module-level to avoid remounting on state change) ────
function RightPanel({ children, title, subtitle, step }: { children: React.ReactNode; title: string; subtitle?: string; step: number }) {
  return (
    <div className="flex-1 overflow-y-auto bg-[#f7f9fc] flex flex-col">
      {/* Logo for mobile */}
      <div className="lg:hidden flex items-center px-6 pt-6 pb-4">
        <Image src="/images/talentwale-logo.svg" alt="Talentwale" width={140} height={18} onError={() => {/* ignore */}} />
      </div>
      <div className="flex-1 flex flex-col max-w-[560px] w-full mx-auto px-6 py-8">
        {step < 9 && <StepProgress current={step} total={9} />}
        <div className="bg-white rounded-[16px] shadow-sm p-8">
          <h1 className="text-[22px] font-bold text-[#111] mb-1">{title}</h1>
          {subtitle && <p className="text-[14px] text-[#777] mb-6">{subtitle}</p>}
          {!subtitle && <div className="mb-6" />}
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Step progress bar ─────────────────────────────────────────────────────────
function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[13px] font-medium text-[#555]">
          Step {Math.min(current, total - 1)}/{total - 1}
        </span>
        <span className="text-[12px] text-[#999]">
          {Math.round((Math.min(current, total) / total) * 100)}% complete
        </span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: total - 1 }, (_, i) => (
          <div
            key={i}
            className={cn(
              "h-[4px] flex-1 rounded-full transition-colors",
              i < current - 1 ? "bg-[#263291]" : i === current - 1 ? "bg-[#263291]" : "bg-[#e0e0e0]"
            )}
          />
        ))}
      </div>
    </div>
  );
}

// ── Main component (inner) ────────────────────────────────────────────────────
function CandidateRegistrationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const rawPhone = searchParams.get("phone") ?? "";
  function normalisePhone(raw: string): string {
    const digits = raw.replace(/\D/g, "");
    return digits.length > 10 ? digits.slice(-10) : digits;
  }
  const phone = normalisePhone(rawPhone);

  // Auth token
  const [token, setToken] = useState<string>("");

  // Step
  const [step, setStep] = useState(1);

  // Step 1 fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [nameErr, setNameErr] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [genderErr, setGenderErr] = useState("");
  const [step1Loading, setStep1Loading] = useState(false);

  // Step 2 — preferences
  const [prefDepts, setPrefDepts] = useState<string[]>([]);
  const [prefTitles, setPrefTitles] = useState<string[]>([]);
  const [prefLocations, setPrefLocations] = useState<string[]>([]);
  const [prefIndustries, setPrefIndustries] = useState<string[]>([]);
  const [prefSubIndustries, setPrefSubIndustries] = useState<string[]>([]);

  // Step 3 — experience type
  const [expType, setExpType] = useState<"fresher" | "experienced" | "">("");
  const [profileMethod, setProfileMethod] = useState<"manual" | "ai" | "">("");

  // Step 4 — personal
  const [dob, setDob] = useState("");
  const [currLocation, setCurrLocation] = useState("");
  const [ctc, setCtc] = useState("");
  const [totalExp, setTotalExp] = useState("");

  // Step 5 — work experience
  const [company, setCompany] = useState("");
  const [designation, setDesignation] = useState("");

  // Step 6 — education
  const [eduLevel, setEduLevel] = useState("");
  const [degree, setDegree] = useState("");
  const [fieldOfStudy, setFieldOfStudy] = useState("");
  const [university, setUniversity] = useState("");
  const [passingYear, setPassingYear] = useState("");
  const [currentlyAttending, setCurrentlyAttending] = useState(false);

  // Step 7 — resume
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeUploading, setResumeUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Step 8 — skills
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  // Step 9 — profile summary (final)
  const [profileData, setProfileData] = useState<Record<string, string>>({});

  // Load token from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("tw_token");
    if (stored) setToken(stored);
  }, []);

  function authHeaders() {
    return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
  }

  // ── Step 1: Register ─────────────────────────────────────────────────────
  async function handleStep1() {
    const nameMsg = v.name(name, "Full name");
    const emailMsg = v.email(email);
    const genderMsg = v.required(gender, "Gender");
    setNameErr(nameMsg);
    setEmailErr(emailMsg);
    setGenderErr(genderMsg);
    if (nameMsg || emailMsg || genderMsg) return;

    setStep1Loading(true);
    try {
      const res = await fetch(`${API_BASE}/api/candidate/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, name: name.trim(), email: email.trim(), gender }),
      });
      if (res.status === 409) {
        // Already registered — try quick login
        const loginRes = await fetch(`${API_BASE}/api/candidate/quick-login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone }),
        });
        if (loginRes.ok) {
          const data = await loginRes.json() as { access_token: string };
          localStorage.setItem("tw_token", data.access_token);
          localStorage.setItem("tw_user_type", "candidate");
          localStorage.setItem("tw_user_name", name.trim());
          setToken(data.access_token);
          setStep(2);
          return;
        }
      }
      if (!res.ok) {
        const err = await res.json() as { detail?: string };
        setNameErr(err.detail ?? "Registration failed. Please try again.");
        return;
      }
      const data = await res.json() as { access_token: string; name: string };
      localStorage.setItem("tw_token", data.access_token);
      localStorage.setItem("tw_user_type", "candidate");
      localStorage.setItem("tw_user_name", data.name);
      setToken(data.access_token);
      setStep(2);
    } catch {
      setNameErr("Network error. Please try again.");
    } finally {
      setStep1Loading(false);
    }
  }

  // ── Step 2: Preferences ──────────────────────────────────────────────────
  async function handleStep2() {
    try {
      await fetch(`${API_BASE}/api/candidate/profile/preferences`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          departments: prefDepts,
          job_titles: prefTitles,
          locations: prefLocations,
          industries: prefIndustries,
          sub_industries: prefSubIndustries,
        }),
      });
    } catch { /* best-effort */ }
    setStep(3);
  }

  // ── Step 3: Experience type ──────────────────────────────────────────────
  async function handleStep3() {
    if (!expType || !profileMethod) return;
    try {
      await fetch(`${API_BASE}/api/candidate/profile/experience`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ experience_type: expType, profile_method: profileMethod }),
      });
    } catch { /* best-effort */ }
    setStep(4);
  }

  // ── Step 4: Personal ─────────────────────────────────────────────────────
  async function handleStep4() {
    try {
      await fetch(`${API_BASE}/api/candidate/profile/personal`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          date_of_birth: dob,
          current_location: currLocation,
          current_ctc: ctc,
          total_experience: totalExp,
          current_company: "",
          current_designation: "",
        }),
      });
    } catch { /* best-effort */ }
    setStep(5);
  }

  // ── Step 5: Work ─────────────────────────────────────────────────────────
  async function handleStep5() {
    try {
      await fetch(`${API_BASE}/api/candidate/profile/work`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          date_of_birth: dob,
          current_location: currLocation,
          current_ctc: ctc,
          total_experience: totalExp,
          current_company: company,
          current_designation: designation,
        }),
      });
    } catch { /* best-effort */ }
    setStep(6);
  }

  // ── Step 6: Education ────────────────────────────────────────────────────
  async function handleStep6() {
    try {
      await fetch(`${API_BASE}/api/candidate/profile/education`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          education_level: eduLevel,
          degree,
          field_of_study: fieldOfStudy,
          university,
          passing_year: passingYear,
          currently_attending: currentlyAttending,
        }),
      });
    } catch { /* best-effort */ }
    setStep(7);
  }

  // ── Step 7: Resume ───────────────────────────────────────────────────────
  async function handleResumeUpload(file: File) {
    setResumeUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_BASE}/api/candidate/upload/resume`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        const data = await res.json() as { url: string };
        setResumeUrl(data.url);
      }
    } catch { /* best-effort */ } finally {
      setResumeUploading(false);
    }
  }

  function handleFileDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) { setResumeFile(file); handleResumeUpload(file); }
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) { setResumeFile(file); handleResumeUpload(file); }
  }

  // ── Step 8: Skills ───────────────────────────────────────────────────────
  function addSkill(s: string) {
    const trimmed = s.trim();
    if (trimmed && !skills.includes(trimmed)) setSkills((p) => [...p, trimmed]);
  }
  function removeSkill(s: string) {
    setSkills((p) => p.filter((x) => x !== s));
  }

  async function handleCompleteProfile() {
    try {
      await fetch(`${API_BASE}/api/candidate/profile/skills`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ skills }),
      });
      await fetch(`${API_BASE}/api/candidate/profile/complete`, {
        method: "POST",
        headers: authHeaders(),
      });
      // Fetch profile for summary
      const res = await fetch(`${API_BASE}/api/candidate/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json() as Record<string, string>;
        setProfileData(data);
      }
    } catch { /* best-effort */ }
    setStep(9);
  }

  // ── Predefined options ────────────────────────────────────────────────────
  const DEPT_OPTIONS = ["Production", "Sales", "Design", "Maintenance", "Quality", "Finance & Accounts", "Engineering", "Human Resources", "Marketing", "Automation", "Purchase", "Supply Chain", "EHS", "Tool Room"];
  const TITLE_OPTIONS = ["Engineer", "Manager", "Executive", "Supervisor", "Technician", "Officer", "Assistant", "Head", "Director", "VP", "Operator"];
  const LOCATION_OPTIONS = ["Ahmedabad, Gujarat", "Surat, Gujarat", "Rajkot, Gujarat", "Vadodara, Gujarat", "Mumbai, Maharashtra", "Pune, Maharashtra", "Delhi, NCR", "Bangalore, Karnataka", "Chennai, Tamil Nadu"];
  const INDUSTRY_OPTIONS = ["Engineering", "Plastic", "Food Processing", "Pharmaceutical", "Automobile", "Textile", "Chemicals", "Metal", "Electricals", "Packaging"];
  const EDU_LEVELS = ["10th", "12th", "Graduation/Diploma", "Masters/Post-Graduation", "Doctorate/PhD"];
  const EXP_OPTIONS = ["Fresher", "<1 Year", "1-2 Years", "2-4 Years", "4-7 Years", "7-10 Years", "10+ Years"];
  const YEARS = Array.from({ length: 2025 - 1990 + 1 }, (_, i) => String(2025 - i));
  const RECOMMENDED_SKILLS = ["Lean Manufacturing", "Quality Control", "AutoCAD", "SolidWorks", "PLC Programming", "SAP", "Six Sigma", "Kaizen", "5S", "FMEA", "PPAP", "GMP", "HACCP", "Injection Moulding", "CNC Operation", "Welding", "Hydraulics"];

  // ── Left panel ────────────────────────────────────────────────────────────
  const LeftPanel = (
    <div
      className="hidden lg:flex w-[380px] shrink-0 flex-col relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, #1a2580 0%, #263291 60%, #2d3ba8 100%)" }}
    >
      <div className="relative z-10 flex flex-col h-full p-10">
        <div className="mb-8">
          <Image
            src="/images/talentwale-logo.svg"
            alt="Talentwale"
            width={160}
            height={20}
            className="brightness-0 invert opacity-90"
            onError={() => {/* ignore */}}
          />
        </div>
        <h2 className="text-[28px] font-bold text-white leading-tight mb-3">
          Get Hired in Top Manufacturing Roles
        </h2>
        <p className="text-white/70 text-[15px] leading-relaxed mb-10">
          Register and connect with leading manufacturing companies across India.
        </p>
        <div className="grid grid-cols-4 gap-3">
          {DEPT_ICONS.map((dept) => (
            <div key={dept} className="flex flex-col items-center gap-2">
              <div className="w-[52px] h-[52px] rounded-[12px] border border-white/25 flex items-center justify-center bg-white/10">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] text-white/80 text-center leading-tight">{dept}</span>
            </div>
          ))}
        </div>
        <div className="mt-auto pt-10">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {["A", "B", "C"].map((l) => (
                <div key={l} className="w-8 h-8 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-white text-[11px] font-bold">
                  {l}
                </div>
              ))}
            </div>
            <p className="text-white/70 text-[13px]">Join 10,000+ candidates already registered</p>
          </div>
        </div>
      </div>
    </div>
  );

  // ── Step renders ──────────────────────────────────────────────────────────

  // Step 1
  if (step === 1) return (
    <div className="flex min-h-screen">
      {LeftPanel}
      <RightPanel title="Create a Candidate Account" subtitle="Fill in your details to get started." step={step}>
        <div className="flex flex-col gap-4">
          {/* Phone (read-only) */}
          <div>
            <label className={labelCls}>Phone Number</label>
            <div className={cn(inputCls, "bg-[#f7f9fc] text-[#888] cursor-not-allowed flex items-center gap-2")}>
              <span>🇮🇳</span>
              <span>+91</span>
              <span>{phone || "(from URL)"}</span>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className={labelCls}>Full Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); if (nameErr) setNameErr(""); }}
              onBlur={() => setNameErr(v.name(name, "Full name"))}
              placeholder="Enter your full name"
              className={cn(inputCls, inputBorderCls(!!nameErr))}
            />
            <ErrorText msg={nameErr} />
          </div>

          {/* Email */}
          <div>
            <label className={labelCls}>Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (emailErr) setEmailErr(""); }}
              onBlur={() => setEmailErr(v.email(email))}
              placeholder="you@example.com"
              className={cn(inputCls, inputBorderCls(!!emailErr))}
            />
            <ErrorText msg={emailErr} />
          </div>

          {/* Gender */}
          <div>
            <label className={labelCls}>Gender *</label>
            <div className="flex gap-2 flex-wrap">
              {["Male", "Female", "Prefer not to say"].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => { setGender(g); if (genderErr) setGenderErr(""); }}
                  className={cn(
                    "px-4 py-2 rounded-full text-[13px] font-medium transition-colors border",
                    gender === g ? pillSel : pillUnsel
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
            <ErrorText msg={genderErr} />
          </div>

          <button
            type="button"
            onClick={handleStep1}
            disabled={step1Loading}
            className="mt-2 w-full py-3 rounded-[8px] bg-[#eb212d] text-white font-semibold text-[15px] hover:bg-[#c91a25] transition-colors disabled:opacity-60"
          >
            {step1Loading ? "Creating account…" : "Get Started"}
          </button>
        </div>
      </RightPanel>
    </div>
  );

  // Step 2
  if (step === 2) return (
    <div className="flex min-h-screen">
      {LeftPanel}
      <RightPanel title="Your Job Preferences" subtitle="Tell us what kind of roles you're looking for." step={step}>
        <div className="flex flex-col gap-5">
          <TagInput label="Preferred Departments *" tags={prefDepts} onAdd={(v) => setPrefDepts((p) => [...p, v])} onRemove={(v) => setPrefDepts((p) => p.filter((x) => x !== v))} options={DEPT_OPTIONS} placeholder="e.g. Production" />
          <TagInput label="Job Titles / Designations" tags={prefTitles} onAdd={(v) => setPrefTitles((p) => [...p, v])} onRemove={(v) => setPrefTitles((p) => p.filter((x) => x !== v))} options={TITLE_OPTIONS} placeholder="e.g. Engineer" />
          <TagInput label="Preferred Locations" tags={prefLocations} onAdd={(v) => setPrefLocations((p) => [...p, v])} onRemove={(v) => setPrefLocations((p) => p.filter((x) => x !== v))} options={LOCATION_OPTIONS} placeholder="e.g. Ahmedabad, Gujarat" />
          <TagInput label="Industries" tags={prefIndustries} onAdd={(v) => setPrefIndustries((p) => [...p, v])} onRemove={(v) => setPrefIndustries((p) => p.filter((x) => x !== v))} options={INDUSTRY_OPTIONS} placeholder="e.g. Engineering" />
          <TagInput label="Sub-Industries" tags={prefSubIndustries} onAdd={(v) => setPrefSubIndustries((p) => [...p, v])} onRemove={(v) => setPrefSubIndustries((p) => p.filter((x) => x !== v))} options={[]} placeholder="Type and press Enter…" />

          <div className="flex gap-3 mt-2">
            <button type="button" onClick={() => setStep(1)} className="flex-1 py-3 rounded-[8px] border border-[#ddd] text-[#555] font-semibold text-[14px] hover:border-[#263291] hover:text-[#263291] transition-colors">
              Back
            </button>
            <button type="button" onClick={handleStep2} className="flex-1 py-3 rounded-[8px] bg-[#eb212d] text-white font-semibold text-[15px] hover:bg-[#c91a25] transition-colors">
              Next
            </button>
          </div>
        </div>
      </RightPanel>
    </div>
  );

  // Step 3
  if (step === 3) return (
    <div className="flex min-h-screen">
      {LeftPanel}
      <RightPanel title="Let's Set Up Your Profile" subtitle="Tell us about your professional background." step={step}>
        <div className="flex flex-col gap-6">
          {/* Fresher / Experienced toggle */}
          <div className="grid grid-cols-2 gap-3">
            {(["fresher", "experienced"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => { setExpType(type); setProfileMethod(""); }}
                className={cn(
                  "flex flex-col items-center gap-2 p-5 rounded-[12px] border-2 text-center transition-all",
                  expType === type
                    ? "border-[#263291] bg-[#f0f3ff]"
                    : "border-[#ddd] bg-white hover:border-[#263291]"
                )}
              >
                <span className="text-2xl">{type === "fresher" ? "🎓" : "⭐"}</span>
                <span className="text-[14px] font-semibold text-[#222]">
                  {type === "fresher" ? "I am Fresher" : "I am Experienced"}
                </span>
                <span className="text-[12px] text-[#777]">
                  {type === "fresher" ? "Starting my career after graduation" : "Worked in a full-time role after graduation"}
                </span>
              </button>
            ))}
          </div>

          {/* Profile method (shown after selecting type) */}
          {expType && (
            <div className="grid grid-cols-2 gap-3">
              {/* AI option */}
              <button
                type="button"
                onClick={() => setProfileMethod("ai")}
                className={cn(
                  "flex flex-col gap-3 p-5 rounded-[12px] border-2 text-left transition-all",
                  profileMethod === "ai"
                    ? "border-[#7c3aed] bg-gradient-to-br from-[#7c3aed]/10 to-[#3b82f6]/10"
                    : "border-[#ddd] hover:border-[#7c3aed]"
                )}
              >
                <span className="text-[13px] font-bold text-[#7c3aed]">Create Profile With AI</span>
                <ul className="space-y-1">
                  {["Auto-fill In Seconds", "Upload Resume", "Smart & Accurate"].map((b) => (
                    <li key={b} className="flex items-center gap-1.5 text-[12px] text-[#555]">
                      <Check className="w-3 h-3 text-[#7c3aed]" />{b}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="mt-1 px-4 py-1.5 rounded-[6px] bg-[#7c3aed] text-white text-[12px] font-semibold self-start"
                >
                  Continue With AI
                </button>
              </button>

              {/* Manual option */}
              <button
                type="button"
                onClick={() => setProfileMethod("manual")}
                className={cn(
                  "flex flex-col gap-3 p-5 rounded-[12px] border-2 text-left transition-all",
                  profileMethod === "manual"
                    ? "border-[#263291] bg-[#f0f3ff]"
                    : "border-[#ddd] hover:border-[#263291]"
                )}
              >
                <span className="text-[13px] font-bold text-[#263291]">Create Profile Manually</span>
                <ul className="space-y-1">
                  {["Fill Details Yourself", "Complete Control", "Takes 5-10 Mins"].map((b) => (
                    <li key={b} className="flex items-center gap-1.5 text-[12px] text-[#555]">
                      <Check className="w-3 h-3 text-[#263291]" />{b}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="mt-1 px-4 py-1.5 rounded-[6px] bg-[#263291] text-white text-[12px] font-semibold self-start"
                >
                  Create Manually
                </button>
              </button>
            </div>
          )}

          <div className="flex gap-3 mt-2">
            <button type="button" onClick={() => setStep(2)} className="flex-1 py-3 rounded-[8px] border border-[#ddd] text-[#555] font-semibold text-[14px] hover:border-[#263291] hover:text-[#263291] transition-colors">
              Back
            </button>
            <button
              type="button"
              onClick={handleStep3}
              disabled={!expType || !profileMethod}
              className="flex-1 py-3 rounded-[8px] bg-[#eb212d] text-white font-semibold text-[15px] hover:bg-[#c91a25] transition-colors disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </RightPanel>
    </div>
  );

  // Step 4
  if (step === 4) return (
    <div className="flex min-h-screen">
      {LeftPanel}
      <RightPanel title="Your Personal Details" subtitle="Help employers know you better." step={step}>
        <div className="flex flex-col gap-4">
          <div>
            <label className={labelCls}>Date of Birth</label>
            <input type="text" value={dob} onChange={(e) => setDob(e.target.value)} placeholder="DD/MM/YYYY" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Current Location</label>
            <input type="text" value={currLocation} onChange={(e) => setCurrLocation(e.target.value)} placeholder="e.g. Ahmedabad, Gujarat" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Current / Expected CTC</label>
            <input type="text" value={ctc} onChange={(e) => setCtc(e.target.value)} placeholder="e.g. 3-5 LPA or 25,000/month" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Total Years of Experience</label>
            <div className="relative">
              <select value={totalExp} onChange={(e) => setTotalExp(e.target.value)} className={cn(inputCls, "appearance-none pr-8")}>
                <option value="">Select experience</option>
                {EXP_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999] pointer-events-none" />
            </div>
          </div>

          <div className="flex gap-3 mt-2">
            <button type="button" onClick={() => setStep(3)} className="flex-1 py-3 rounded-[8px] border border-[#ddd] text-[#555] font-semibold text-[14px] hover:border-[#263291] hover:text-[#263291] transition-colors">
              Back
            </button>
            <button type="button" onClick={handleStep4} className="flex-1 py-3 rounded-[8px] bg-[#eb212d] text-white font-semibold text-[15px] hover:bg-[#c91a25] transition-colors">
              Next
            </button>
          </div>
        </div>
      </RightPanel>
    </div>
  );

  // Step 5
  if (step === 5) return (
    <div className="flex min-h-screen">
      {LeftPanel}
      <RightPanel
        title="Your Work Experience"
        subtitle={expType === "fresher" ? "These fields are optional for freshers." : "Tell us about your current or last role."}
        step={step}
      >
        <div className="flex flex-col gap-4">
          <div>
            <label className={cn(labelCls, expType === "fresher" && "text-[#aaa]")}>
              Current/Last Company Name{expType === "fresher" ? " (optional)" : ""}
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Demo Industries Pvt Ltd"
              className={cn(inputCls, expType === "fresher" && "opacity-60")}
            />
          </div>
          <div>
            <label className={cn(labelCls, expType === "fresher" && "text-[#aaa]")}>
              Current/Last Designation{expType === "fresher" ? " (optional)" : ""}
            </label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. Production Engineer"
              className={cn(inputCls, expType === "fresher" && "opacity-60")}
            />
          </div>

          <div className="flex gap-3 mt-2">
            <button type="button" onClick={() => setStep(4)} className="flex-1 py-3 rounded-[8px] border border-[#ddd] text-[#555] font-semibold text-[14px] hover:border-[#263291] hover:text-[#263291] transition-colors">
              Back
            </button>
            <button type="button" onClick={handleStep5} className="flex-1 py-3 rounded-[8px] bg-[#eb212d] text-white font-semibold text-[15px] hover:bg-[#c91a25] transition-colors">
              Next
            </button>
          </div>
        </div>
      </RightPanel>
    </div>
  );

  // Step 6
  if (step === 6) return (
    <div className="flex min-h-screen">
      {LeftPanel}
      <RightPanel title="Your Education Background" subtitle="Tell us about your academic qualifications." step={step}>
        <div className="flex flex-col gap-5">
          {/* Education level pills */}
          <div>
            <label className={labelCls}>Education Level *</label>
            <div className="flex flex-wrap gap-2">
              {EDU_LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setEduLevel(l)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors border",
                    eduLevel === l ? pillSel : pillUnsel
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Conditional fields */}
          {eduLevel && (
            <>
              <div>
                <label className={labelCls}>Degree / Course</label>
                <input type="text" value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="e.g. B.E. Mechanical" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Field of Study</label>
                <input type="text" value={fieldOfStudy} onChange={(e) => setFieldOfStudy(e.target.value)} placeholder="e.g. Mechanical Engineering" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>University / Board / Institute</label>
                <input type="text" value={university} onChange={(e) => setUniversity(e.target.value)} placeholder="e.g. GTU Ahmedabad" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Passing Year</label>
                <div className="relative">
                  <select value={passingYear} onChange={(e) => setPassingYear(e.target.value)} className={cn(inputCls, "appearance-none pr-8")}>
                    <option value="">Select year</option>
                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999] pointer-events-none" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentlyAttending}
                  onChange={(e) => setCurrentlyAttending(e.target.checked)}
                  className="w-4 h-4 accent-[#263291]"
                />
                <span className="text-[13px] text-[#555]">I Currently Attend</span>
              </label>
            </>
          )}

          <div className="flex gap-3 mt-2">
            <button type="button" onClick={() => setStep(5)} className="flex-1 py-3 rounded-[8px] border border-[#ddd] text-[#555] font-semibold text-[14px] hover:border-[#263291] hover:text-[#263291] transition-colors">
              Back
            </button>
            <button type="button" onClick={handleStep6} className="flex-1 py-3 rounded-[8px] bg-[#eb212d] text-white font-semibold text-[15px] hover:bg-[#c91a25] transition-colors">
              Next
            </button>
          </div>
        </div>
      </RightPanel>
    </div>
  );

  // Step 7
  if (step === 7) return (
    <div className="flex min-h-screen">
      {LeftPanel}
      <RightPanel title="Upload Your Resume" subtitle="Upload your resume to let employers find you faster." step={step}>
        <div className="flex flex-col gap-5">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "border-2 border-dashed rounded-[12px] p-10 flex flex-col items-center gap-3 cursor-pointer transition-colors",
              resumeFile ? "border-[#263291] bg-[#f0f3ff]" : "border-[#ddd] hover:border-[#263291] hover:bg-[#f7f9fc]"
            )}
          >
            {resumeFile ? (
              <>
                <div className="w-12 h-12 rounded-full bg-[#263291]/10 flex items-center justify-center">
                  <Check className="w-6 h-6 text-[#263291]" />
                </div>
                <p className="text-[14px] font-semibold text-[#263291]">{resumeFile.name}</p>
                {resumeUploading
                  ? <p className="text-[12px] text-[#999]">Uploading…</p>
                  : resumeUrl
                    ? <p className="text-[12px] text-green-600">Uploaded successfully</p>
                    : null
                }
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-[#f0f3ff] flex items-center justify-center">
                  <Upload className="w-6 h-6 text-[#263291]" />
                </div>
                <p className="text-[14px] font-semibold text-[#333]">Drag & drop your resume here or click to browse</p>
                <p className="text-[12px] text-[#999]">Accepted: PDF, DOC, DOCX</p>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={handleFileInput}
          />

          <div className="flex gap-3 mt-2">
            <button type="button" onClick={() => setStep(6)} className="flex-1 py-3 rounded-[8px] border border-[#ddd] text-[#555] font-semibold text-[14px] hover:border-[#263291] hover:text-[#263291] transition-colors">
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(8)}
              className="flex-1 py-3 rounded-[8px] bg-[#eb212d] text-white font-semibold text-[15px] hover:bg-[#c91a25] transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </RightPanel>
    </div>
  );

  // Step 8
  if (step === 8) return (
    <div className="flex min-h-screen">
      {LeftPanel}
      <RightPanel title="What Are Some of Your Skills?" subtitle="Add skills to match with the right jobs." step={step}>
        <div className="flex flex-col gap-5">
          {/* Selected skills */}
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <span key={s} className="flex items-center gap-1.5 bg-[#f0f3ff] text-[#263291] text-[12px] font-medium px-3 py-1 rounded-full">
                  {s}
                  <button type="button" onClick={() => removeSkill(s)} className="hover:text-red-500 transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Input */}
          <div>
            <label className={labelCls}>Enter Your Skills *</label>
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && skillInput.trim()) {
                  e.preventDefault();
                  addSkill(skillInput);
                  setSkillInput("");
                }
              }}
              placeholder="Type a skill and press Enter…"
              className={inputCls}
            />
          </div>

          {/* Recommended skills */}
          <div>
            <p className="text-[12px] font-semibold text-[#555] mb-2">Recommended Skills</p>
            <div className="flex flex-wrap gap-2">
              {RECOMMENDED_SKILLS.filter((s) => !skills.includes(s)).slice(0, 10).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addSkill(s)}
                  className="px-3 py-1 rounded-full text-[12px] border border-[#ddd] text-[#555] hover:border-[#263291] hover:text-[#263291] hover:bg-[#f0f3ff] transition-colors"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[12px] text-[#999] leading-relaxed">
            You&apos;ll see jobs that align with as many of your selected skills as possible.
          </p>

          <div className="flex gap-3 mt-2">
            <button type="button" onClick={() => setStep(7)} className="flex-1 py-3 rounded-[8px] border border-[#ddd] text-[#555] font-semibold text-[14px] hover:border-[#263291] hover:text-[#263291] transition-colors">
              Back
            </button>
            <button
              type="button"
              onClick={handleCompleteProfile}
              className="flex-1 py-3 rounded-[8px] bg-[#eb212d] text-white font-semibold text-[15px] hover:bg-[#c91a25] transition-colors"
            >
              Complete Profile
            </button>
          </div>
        </div>
      </RightPanel>
    </div>
  );

  // Step 9 — Final profile card
  const displayName = profileData.name ?? name;
  const displayDesignation = profileData.current_designation ?? designation;
  const displayEmail = profileData.email ?? email;
  const displaySkills = (profileData.skills ?? skills.join(",")).split(",").filter(Boolean);
  const initials = displayName.trim().split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

  return (
    <div className="flex min-h-screen">
      {LeftPanel}
      <div className="flex-1 overflow-y-auto bg-[#f7f9fc] flex flex-col items-center justify-center px-6 py-12">
        <div className="bg-white rounded-[20px] shadow-md p-8 w-full max-w-[480px]">
          <div className="flex flex-col items-center gap-4 mb-6">
            <div className="w-[80px] h-[80px] rounded-full bg-[#263291] flex items-center justify-center text-white text-[28px] font-bold">
              {initials || <User className="w-8 h-8" />}
            </div>
            <div className="text-center">
              <h2 className="text-[20px] font-bold text-[#111]">{displayName}</h2>
              {displayDesignation && <p className="text-[14px] text-[#666] mt-0.5">{displayDesignation}</p>}
              <p className="text-[13px] text-[#999] mt-0.5">{displayEmail}</p>
              <p className="text-[13px] text-[#999]">+91 {phone}</p>
            </div>
          </div>

          {displaySkills.length > 0 && (
            <div className="mb-6">
              <p className="text-[12px] font-semibold text-[#555] mb-2">Skills</p>
              <div className="flex flex-wrap gap-2">
                {displaySkills.map((s) => (
                  <span key={s} className="bg-[#f0f3ff] text-[#263291] text-[12px] font-medium px-3 py-1 rounded-full">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-[12px] bg-[#f0f3ff] border border-[#c5cae9] p-4 mb-6 text-center">
            <p className="text-[14px] font-semibold text-[#263291]">Check Out Your TalentWale Profile!</p>
            <p className="text-[13px] text-[#555] mt-1">Your profile is now live. Start exploring jobs!</p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/candidate/dashboard")}
            className="w-full py-3 rounded-[8px] bg-[#263291] text-white font-semibold text-[15px] hover:bg-[#1e2875] transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page wrapper with Suspense ─────────────────────────────────────────────────
export default function CandidateRegistrationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f9fc] flex items-center justify-center"><p className="text-[#999]">Loading…</p></div>}>
      <CandidateRegistrationContent />
    </Suspense>
  );
}
