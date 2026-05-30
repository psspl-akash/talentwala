"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Briefcase,
  Building2,
  LogOut,
  Search,
  ChevronDown,
  MapPin,
  Mail,
  Phone,
  User,
  Edit2,
  Plus,
  X,
  Trash2,
  FileText,
  ExternalLink,
  AlertTriangle,
  Upload,
  Bookmark,
  Bell,
  Globe,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ── Types ─────────────────────────────────────────────────────────────────────

interface WorkExperienceItem {
  company: string;
  role: string;
  start_month: string;
  start_year: string;
  end_month: string;
  end_year: string;
  is_current: boolean;
  description: string;
}

interface EducationItem {
  level: string;
  degree: string;
  field_of_study: string;
  university: string;
  passing_year: string;
  currently_attending: boolean;
  percentage_cgpa: string;
}

interface CertificateItem {
  name: string;
  issuer: string;
  issue_year: string;
  expiry_year: string;
  url: string;
}

interface ReferenceItem {
  name: string;
  company: string;
  role: string;
  email: string;
  phone: string;
}

interface AchievementItem {
  title: string;
  description: string;
  year: string;
}

interface SocialLinks {
  linkedin?: string;
  github?: string;
  twitter?: string;
  website?: string;
  instagram?: string;
}

interface PendingSection {
  section: string;
  gain: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ProfileData = any;

// ── Helpers ───────────────────────────────────────────────────────────────────

function authHeaders() {
  const token = typeof window !== "undefined" ? localStorage.getItem("tw_token") : null;
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS_WORK = Array.from({ length: CURRENT_YEAR - 1999 }, (_, i) => String(CURRENT_YEAR - i));
const YEARS_EDU = Array.from({ length: CURRENT_YEAR - 1989 }, (_, i) => String(CURRENT_YEAR - i));
const TRAVEL_OPTIONS = ["No", "Domestically", "Internationally", "Both"];
const EDU_LEVELS = ["10th", "12th", "Graduation/Diploma", "Masters", "Doctorate/PhD"];

// ── Completion Ring ────────────────────────────────────────────────────────────

function CompletionRing({ percent }: { percent: number }) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - percent / 100);
  const color = percent < 40 ? "#eb212d" : percent < 75 ? "#f59e0b" : "#22c55e";
  return (
    <svg width="88" height="88" className="absolute inset-0 -rotate-90">
      <circle cx="44" cy="44" r={r} strokeWidth="5" stroke="#e5e7eb" fill="none" />
      <circle
        cx="44" cy="44" r={r} strokeWidth="5" fill="none"
        stroke={color}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-700"
      />
    </svg>
  );
}

// ── Tag chip ──────────────────────────────────────────────────────────────────

function TagChip({ label, onRemove }: { label: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#eef1ff] text-[#263291] text-[12px] font-semibold border border-[#c7cef5]">
      {label}
      {onRemove && (
        <button type="button" onClick={onRemove} className="ml-0.5 text-[#263291] hover:text-[#eb212d]">
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({
  id, title, gain, onEdit, onAdd, editing, children,
}: {
  id: string;
  title: string;
  gain?: number;
  onEdit?: () => void;
  onAdd?: () => void;
  editing?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className="bg-white rounded-[14px] border border-[#eaeaea] shadow-sm overflow-hidden mb-5">
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#f0f0f0]">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 rounded-full bg-[#263291] shrink-0" />
          <h3 className="text-[17px] font-bold text-[#111]">{title}</h3>
          {gain !== undefined && gain > 0 && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200">
              +{gain}%
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="flex items-center gap-1.5 text-[13px] font-semibold text-[#263291] border border-[#263291] rounded-[6px] px-3 py-1.5 hover:bg-[#263291] hover:text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className={cn(
                "flex items-center gap-1.5 text-[13px] font-semibold rounded-[6px] px-3 py-1.5 transition-colors border",
                editing
                  ? "bg-gray-100 text-[#555] border-gray-200"
                  : "text-[#263291] border-[#263291] hover:bg-[#263291] hover:text-white"
              )}
            >
              {editing ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
              {editing ? "Cancel" : "Edit"}
            </button>
          )}
        </div>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────

function Toast({ msg, type, onDone }: { msg: string; type: "success" | "error"; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className={cn(
      "fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-[10px] shadow-lg text-white text-[14px] font-semibold animate-fade-in",
      type === "success" ? "bg-green-500" : "bg-red-500"
    )}>
      {type === "success" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
      {msg}
    </div>
  );
}

// ── Main Profile Page ──────────────────────────────────────────────────────────

export default function CandidateProfilePage() {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [activeTab, setActiveTab] = useState("resume");

  // Section editing states
  const [editingBasic, setEditingBasic] = useState(false);
  const [editingSummary, setEditingSummary] = useState(false);
  const [editingSkills, setEditingSkills] = useState(false);
  const [editingPreferences, setEditingPreferences] = useState(false);
  const [editingTravel, setEditingTravel] = useState(false);
  const [editingSocial, setEditingSocial] = useState(false);

  // Work experience
  const [addingWork, setAddingWork] = useState(false);
  const [editWorkIdx, setEditWorkIdx] = useState<number | null>(null);
  const [workForm, setWorkForm] = useState<WorkExperienceItem>({
    company: "", role: "", start_month: "", start_year: "",
    end_month: "", end_year: "", is_current: false, description: "",
  });

  // Education
  const [addingEdu, setAddingEdu] = useState(false);
  const [editEduIdx, setEditEduIdx] = useState<number | null>(null);
  const [eduForm, setEduForm] = useState<EducationItem>({
    level: "", degree: "", field_of_study: "", university: "",
    passing_year: "", currently_attending: false, percentage_cgpa: "",
  });

  // Certificates
  const [addingCert, setAddingCert] = useState(false);
  const [editCertIdx, setEditCertIdx] = useState<number | null>(null);
  const [certForm, setCertForm] = useState<CertificateItem>({
    name: "", issuer: "", issue_year: "", expiry_year: "", url: "",
  });

  // References
  const [addingRef, setAddingRef] = useState(false);
  const [editRefIdx, setEditRefIdx] = useState<number | null>(null);
  const [refForm, setRefForm] = useState<ReferenceItem>({
    name: "", company: "", role: "", email: "", phone: "",
  });

  // Achievements
  const [addingAch, setAddingAch] = useState(false);
  const [editAchIdx, setEditAchIdx] = useState<number | null>(null);
  const [achForm, setAchForm] = useState<AchievementItem>({
    title: "", description: "", year: "",
  });

  // Form values
  const [basicForm, setBasicForm] = useState({ name: "", current_designation: "", current_location: "" });
  const [summaryVal, setSummaryVal] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [skillsList, setSkillsList] = useState<string[]>([]);
  const [prefDepts, setPrefDepts] = useState<string[]>([]);
  const [prefTitles, setPrefTitles] = useState<string[]>([]);
  const [prefLocs, setPrefLocs] = useState<string[]>([]);
  const [prefInds, setPrefInds] = useState<string[]>([]);
  const [prefSubInds, setPrefSubInds] = useState<string[]>([]);
  const [prefInput, setPrefInput] = useState({ dept: "", title: "", loc: "", ind: "", sub: "" });
  const [travelForm, setTravelForm] = useState({ has_passport: false, willing_to_travel: "" });
  const [socialForm, setSocialForm] = useState<SocialLinks>({
    linkedin: "", github: "", twitter: "", website: "", instagram: "",
  });

  // Section refs for scroll
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const TABS = [
    { id: "resume", label: "Resume" },
    { id: "summary", label: "Profile Summary" },
    { id: "work", label: "Work Experience" },
    { id: "education", label: "Education" },
    { id: "certificates", label: "Certificates & Patents" },
    { id: "skills", label: "Skills" },
    { id: "references", label: "References" },
    { id: "achievements", label: "Achievements" },
    { id: "preferences", label: "Preferences" },
    { id: "travel", label: "Travel Information" },
    { id: "social", label: "Social Links" },
  ];

  const showToast = useCallback((msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
  }, []);

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/candidate/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setUserName(data.name || "");
        setSummaryVal(data.profile_summary || "");
        setSkillsList((data.skills || "").split(",").map((s: string) => s.trim()).filter(Boolean));
        setPrefDepts((data.preferred_departments || "").split(",").map((s: string) => s.trim()).filter(Boolean));
        setPrefTitles((data.preferred_job_titles || "").split(",").map((s: string) => s.trim()).filter(Boolean));
        setPrefLocs((data.preferred_locations || "").split(",").map((s: string) => s.trim()).filter(Boolean));
        setPrefInds((data.preferred_industries || "").split(",").map((s: string) => s.trim()).filter(Boolean));
        setPrefSubInds((data.preferred_sub_industries || "").split(",").map((s: string) => s.trim()).filter(Boolean));
        setTravelForm({ has_passport: data.has_passport || false, willing_to_travel: data.willing_to_travel || "" });
        setSocialForm({
          linkedin: data.social_links?.linkedin || "",
          github: data.social_links?.github || "",
          twitter: data.social_links?.twitter || "",
          website: data.social_links?.website || "",
          instagram: data.social_links?.instagram || "",
        });
        setBasicForm({
          name: data.name || "",
          current_designation: data.current_designation || "",
          current_location: data.current_location || "",
        });
      }
    } catch { /* offline */ }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    const userType = localStorage.getItem("tw_user_type");
    if (!token || userType !== "candidate") {
      router.replace("/login");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadProfile();
  }, [router, loadProfile]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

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

  function scrollToSection(id: string) {
    setActiveTab(id);
    const el = sectionRefs.current[id];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Intersection observer to update active tab
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveTab(entry.target.id);
          }
        }
      },
      { threshold: 0.3, rootMargin: "-80px 0px -60% 0px" }
    );
    Object.values(sectionRefs.current).forEach((el) => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [profile]);

  async function apiCall(url: string, body: unknown, successMsg: string) {
    try {
      const res = await fetch(`${API_BASE}${url}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(body),
      });
      if (res.ok) {
        showToast(successMsg, "success");
        await loadProfile();
        return true;
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.detail || "Save failed.", "error");
        return false;
      }
    } catch {
      showToast("Network error. Please try again.", "error");
      return false;
    }
  }

  // ── Save handlers ──────────────────────────────────────────────────────────

  async function saveBasicInfo() {
    const ok = await apiCall("/api/candidate/profile/basic-info", basicForm, "Profile updated!");
    if (ok) setEditingBasic(false);
  }

  async function saveSummary() {
    const ok = await apiCall("/api/candidate/profile/summary", { summary: summaryVal }, "Summary saved!");
    if (ok) setEditingSummary(false);
  }

  async function saveSkills() {
    const ok = await apiCall("/api/candidate/profile/skills", { skills: skillsList }, "Skills saved!");
    if (ok) setEditingSkills(false);
  }

  async function savePreferences() {
    const ok = await apiCall("/api/candidate/profile/preferences", {
      departments: prefDepts,
      job_titles: prefTitles,
      locations: prefLocs,
      industries: prefInds,
      sub_industries: prefSubInds,
    }, "Preferences saved!");
    if (ok) setEditingPreferences(false);
  }

  async function saveTravel() {
    const ok = await apiCall("/api/candidate/profile/travel", travelForm, "Travel info saved!");
    if (ok) setEditingTravel(false);
  }

  async function saveSocial() {
    const ok = await apiCall("/api/candidate/profile/social-links", socialForm, "Social links saved!");
    if (ok) setEditingSocial(false);
  }

  async function saveWorkExperiences(items: WorkExperienceItem[]) {
    const ok = await apiCall("/api/candidate/profile/work-experiences", items, "Work experience saved!");
    if (ok) { setAddingWork(false); setEditWorkIdx(null); }
  }

  async function saveEducations(items: EducationItem[]) {
    const ok = await apiCall("/api/candidate/profile/educations", items, "Education saved!");
    if (ok) { setAddingEdu(false); setEditEduIdx(null); }
  }

  async function saveCertificates(items: CertificateItem[]) {
    const ok = await apiCall("/api/candidate/profile/certificates", items, "Certificates saved!");
    if (ok) { setAddingCert(false); setEditCertIdx(null); }
  }

  async function saveReferences(items: ReferenceItem[]) {
    const ok = await apiCall("/api/candidate/profile/references", items, "References saved!");
    if (ok) { setAddingRef(false); setEditRefIdx(null); }
  }

  async function saveAchievements(items: AchievementItem[]) {
    const ok = await apiCall("/api/candidate/profile/achievements", items, "Achievements saved!");
    if (ok) { setAddingAch(false); setEditAchIdx(null); }
  }

  const completion = profile?.profile_completion ?? 0;
  const pendingSections: PendingSection[] = profile?.pending_sections ?? [];
  const displayName = profile?.name || userName;
  const designation = profile?.current_designation || "";
  const location = profile?.current_location || "";
  const email = profile?.email || "";
  const phone = profile?.phone ? `+91-${profile.phone}` : "";
  const gender = profile?.gender || "";
  const initials = displayName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) || "?";

  const workExperiences: WorkExperienceItem[] = profile?.work_experiences ?? [];
  const educations: EducationItem[] = profile?.educations ?? [];
  const certificates: CertificateItem[] = profile?.certificates ?? [];
  const referencesData: ReferenceItem[] = profile?.references_data ?? [];
  const achievementsData: AchievementItem[] = profile?.achievements_data ?? [];
  const socialLinks: SocialLinks = profile?.social_links ?? {};

  const pendingGain = (section: string) => {
    const p = pendingSections.find((s) => s.section === section);
    return p?.gain;
  };

  return (
    <div className="flex flex-col h-screen bg-[#f4f7fa] overflow-hidden">
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      {/* ═══════════════════ HEADER ═══════════════════ */}
      <header className="h-[76px] bg-white shadow-sm shrink-0 flex items-center justify-between px-6 lg:px-10 z-10 relative">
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
            <Link href="/candidate/dashboard" className="text-[14px] font-medium text-[#555] hover:text-[#263291] transition-colors pb-1">
              Dashboard
            </Link>
            <Link href="#" className="text-[14px] font-medium text-[#555] hover:text-[#263291] transition-colors pb-1">
              Messages
            </Link>
            <Link href="/candidate/profile" className="text-[14px] font-bold text-[#263291] border-b-[3px] border-[#263291] pb-1">
              Profile
            </Link>
          </div>

          <div className="w-[1px] h-[30px] bg-[#eaeaea] hidden lg:block" />

          <button type="button" className="relative p-2 text-[#555] hover:text-[#263291] transition-colors rounded-full hover:bg-gray-100 cursor-pointer" hidden>
            <Bell className="w-[22px] h-[22px]" />
            <span className="absolute top-1.5 right-1.5 w-[9px] h-[9px] bg-[#eb212d] rounded-full border-2 border-white" />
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
                <span className="text-[13px] font-bold text-[#222] max-w-[100px] truncate leading-tight">{displayName}</span>
              </div>
              <ChevronDown className={cn("w-[18px] h-[18px] text-[#555] transition-transform shrink-0", dropdownOpen && "rotate-180")} />
            </button>

            {dropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-[180px] bg-white rounded-[10px] shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-[#eeeeee] z-50 py-2">
                <Link href="/candidate/account-settings" className="block px-4 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f8f9ff] hover:text-[#263291] transition-colors" onClick={() => setDropdownOpen(false)}>
                  Account Settings
                </Link>
                <div className="w-full h-[1px] bg-[#f0f0f0] my-1" />
                <button type="button" onClick={logout} className="w-full text-left px-4 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#fff5f5] hover:text-[#eb212d] transition-colors">
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ═══════════════════ MAIN CONTENT AREA ═══════════════════ */}
      <div className="flex-1 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-[350px] bg-gradient-to-b from-[#f0f2ff] to-transparent pointer-events-none" />

        <div className="max-w-[1440px] mx-auto w-full h-full flex gap-6 px-6 lg:px-10 py-6 relative z-10">

          {/* ═══════════════════ LEFT SIDEBAR ═══════════════════ */}
          <aside className="w-[280px] shrink-0 flex flex-col gap-4 overflow-y-auto pb-6 custom-scrollbar">

            {/* Profile card */}
            <div className="bg-white rounded-[16px] border border-[#eaeaea] shadow-sm p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="relative w-[88px] h-[88px] flex items-center justify-center">
                  <CompletionRing percent={completion} />
                  <div className="relative z-10 w-[70px] h-[70px] rounded-full bg-[#263291] flex items-center justify-center text-white text-[22px] font-bold border-[3px] border-white shadow-sm">
                    {initials}
                  </div>
                  <div className="absolute bottom-[-2px] left-1/2 -translate-x-1/2 z-20 bg-[#eb212d] text-white text-[10px] font-bold rounded-full px-2 py-0.5 shadow-sm whitespace-nowrap">
                    {completion}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingBasic(!editingBasic);
                    setBasicForm({ name: profile?.name || "", current_designation: profile?.current_designation || "", current_location: profile?.current_location || "" });
                  }}
                  className="flex items-center gap-1 text-[12px] font-semibold text-[#263291] border border-[#263291] rounded-[6px] px-2.5 py-1.5 hover:bg-[#263291] hover:text-white transition-colors"
                >
                  <Edit2 className="w-3 h-3" />
                  Edit
                </button>
              </div>

              {editingBasic ? (
                <div className="flex flex-col gap-2 mb-3">
                  <input
                    value={basicForm.name}
                    onChange={(e) => setBasicForm({ ...basicForm, name: e.target.value })}
                    placeholder="Full Name"
                    className="w-full border border-[#e0e0e0] rounded-[6px] px-3 py-1.5 text-[13px] outline-none focus:border-[#263291]"
                  />
                  <input
                    value={basicForm.current_designation}
                    onChange={(e) => setBasicForm({ ...basicForm, current_designation: e.target.value })}
                    placeholder="Designation"
                    className="w-full border border-[#e0e0e0] rounded-[6px] px-3 py-1.5 text-[13px] outline-none focus:border-[#263291]"
                  />
                  <input
                    value={basicForm.current_location}
                    onChange={(e) => setBasicForm({ ...basicForm, current_location: e.target.value })}
                    placeholder="Location"
                    className="w-full border border-[#e0e0e0] rounded-[6px] px-3 py-1.5 text-[13px] outline-none focus:border-[#263291]"
                  />
                  <div className="flex gap-2 mt-1">
                    <button type="button" onClick={saveBasicInfo} className="flex-1 bg-[#263291] text-white text-[12px] font-bold py-1.5 rounded-[6px] hover:bg-[#1e2875] transition-colors">
                      Save
                    </button>
                    <button type="button" onClick={() => setEditingBasic(false)} className="flex-1 border border-[#e0e0e0] text-[#555] text-[12px] font-semibold py-1.5 rounded-[6px] hover:bg-gray-50 transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-[16px] font-extrabold text-[#111] leading-tight truncate">{displayName}</p>
                  {designation && <p className="text-[12px] font-medium text-[#888] mt-0.5 truncate">{designation}</p>}
                </>
              )}

              <div className="flex flex-col gap-2 mt-3 text-[12px] text-[#555]">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#999] shrink-0" />
                  <span className={cn("truncate", !location && "text-[#aaa] italic")}>{location || "Add location"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#999] shrink-0" />
                  <span className="truncate flex-1">{email || "No email"}</span>
                  {email && <span className="text-[11px] font-bold text-[#eb212d] shrink-0 cursor-pointer hover:underline" hidden>Verify</span>}
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#999] shrink-0" />
                  <span className="truncate flex-1">{phone}</span>
                  {phone && <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />}
                </div>
                {gender && (
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[#999] shrink-0" />
                    <span className="truncate capitalize">{gender}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Score card */}
            <div className="bg-white rounded-[16px] border border-[#eaeaea] shadow-sm p-5">
              <div className="flex items-center gap-4 mb-3">
                <div className="relative w-[64px] h-[64px] flex items-center justify-center shrink-0">
                  <svg width="64" height="64" className="-rotate-90 absolute inset-0">
                    <circle cx="32" cy="32" r="26" strokeWidth="5" stroke="#e5e7eb" fill="none" />
                    <circle
                      cx="32" cy="32" r="26" strokeWidth="5" fill="none"
                      stroke={completion < 40 ? "#eb212d" : completion < 75 ? "#f59e0b" : "#22c55e"}
                      strokeDasharray={2 * Math.PI * 26}
                      strokeDashoffset={2 * Math.PI * 26 * (1 - completion / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="text-[14px] font-extrabold text-[#111] relative z-10">{completion}%</span>
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#111]">Profile score</p>
                  <p className="text-[11px] text-[#888] leading-snug mt-0.5">Complete missing sections to improve visibility.</p>
                </div>
              </div>

              {pendingSections.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-[#888] uppercase tracking-wide mb-2">Pending actions</p>
                  <div className="flex flex-col gap-1.5">
                    {pendingSections.map((ps) => (
                      <div key={ps.section} className="flex items-center gap-2 text-[12px]">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="flex-1 text-[#555] truncate">{ps.section}</span>
                        <span className="text-[11px] font-bold text-amber-600 shrink-0">+{ps.gain}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Nav */}
            <div className="bg-[#263291] rounded-[16px] shadow-[0_12px_40px_rgba(38,50,145,0.25)] p-4 border border-[#1e2875]">
              <nav className="flex flex-col gap-1">
                {[
                  { label: "Dashboard", icon: LayoutDashboard, href: "/candidate/dashboard" },
                  { label: "Jobs", icon: Briefcase, href: "/jobs-listing" },
                  { label: "Top Companies", icon: Building2, href: "/jobs-listing" },
                ].map(({ label, icon: Icon, href }) => (
                  <Link
                    key={label}
                    href={href}
                    className="flex items-center gap-3 px-4 py-3 rounded-[10px] text-[14px] font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-all"
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0 text-white/80" />
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="mt-3 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-3 px-4 py-3 w-full rounded-[10px] text-[14px] font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                >
                  <LogOut className="w-[18px] h-[18px] shrink-0 text-white/80" />
                  Log Out
                </button>
              </div>
            </div>
          </aside>

          {/* ═══════════════════ RIGHT CONTENT ═══════════════════ */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

            {/* Sticky tabs */}
            <div className="sticky top-0 z-20 bg-[#f4f7fa] pb-3">
              <div className="bg-white rounded-[12px] border border-[#eaeaea] shadow-sm overflow-x-auto">
                <div className="flex items-center gap-0 min-w-max px-2">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => scrollToSection(tab.id)}
                      className={cn(
                        "px-4 py-3.5 text-[13px] font-semibold whitespace-nowrap transition-all border-b-[2px] -mb-[1px]",
                        activeTab === tab.id
                          ? "text-[#263291] border-[#263291]"
                          : "text-[#777] border-transparent hover:text-[#444]"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sections */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pb-12 pr-1">

              {/* ── Resume ── */}
              <div ref={(el) => { sectionRefs.current["resume"] = el; }}>
                <Section id="resume" title="Resume" gain={pendingGain("Resume")}>
                  {profile?.resume_url ? (
                    <div className="flex items-center gap-4 p-4 border border-[#e0e0e0] rounded-[10px] bg-[#f9fafb]">
                      <FileText className="w-10 h-10 text-[#263291] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-[#222] truncate">
                          {profile.resume_url.split("/").pop()}
                        </p>
                        <a
                          href={`${API_BASE}${profile.resume_url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[12px] text-[#263291] font-medium hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <ExternalLink className="w-3 h-3" />
                          View / Download
                        </a>
                      </div>
                      <label className="flex items-center gap-1.5 text-[13px] font-semibold text-[#263291] border border-[#263291] rounded-[6px] px-3 py-1.5 hover:bg-[#263291] hover:text-white transition-colors cursor-pointer">
                        <Upload className="w-4 h-4" />
                        Replace
                        <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const fd = new FormData();
                          fd.append("file", file);
                          const token = localStorage.getItem("tw_token");
                          fetch(`${API_BASE}/api/candidate/upload/resume`, {
                            method: "POST",
                            headers: { Authorization: `Bearer ${token}` },
                            body: fd,
                          }).then(async (r) => {
                            if (r.ok) { showToast("Resume uploaded!", "success"); await loadProfile(); }
                            else showToast("Upload failed.", "error");
                          }).catch(() => showToast("Network error.", "error"));
                        }} />
                      </label>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-[#c7cef5] rounded-[10px] p-10 cursor-pointer hover:border-[#263291] hover:bg-[#f8f9ff] transition-colors group">
                      <FileText className="w-12 h-12 text-[#c7cef5] group-hover:text-[#263291] transition-colors" />
                      <div className="text-center">
                        <p className="text-[15px] font-semibold text-[#555]">Upload your resume</p>
                        <p className="text-[12px] text-[#aaa] mt-1">PDF, DOC, DOCX (max 5MB)</p>
                      </div>
                      <div className="flex items-center gap-2 bg-[#263291] text-white text-[13px] font-bold px-5 py-2.5 rounded-[8px] hover:bg-[#1e2875] transition-colors mt-1">
                        <Upload className="w-4 h-4" />
                        Upload Resume
                      </div>
                      <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const fd = new FormData();
                        fd.append("file", file);
                        const token = localStorage.getItem("tw_token");
                        fetch(`${API_BASE}/api/candidate/upload/resume`, {
                          method: "POST",
                          headers: { Authorization: `Bearer ${token}` },
                          body: fd,
                        }).then(async (r) => {
                          if (r.ok) { showToast("Resume uploaded!", "success"); await loadProfile(); }
                          else showToast("Upload failed.", "error");
                        }).catch(() => showToast("Network error.", "error"));
                      }} />
                    </label>
                  )}
                </Section>
              </div>

              {/* ── Profile Summary ── */}
              <div ref={(el) => { sectionRefs.current["summary"] = el; }}>
                <Section
                  id="summary"
                  title="Profile Summary"
                  gain={pendingGain("Profile Summary")}
                  onEdit={() => { setEditingSummary(!editingSummary); setSummaryVal(profile?.profile_summary || ""); }}
                  editing={editingSummary}
                >
                  {editingSummary ? (
                    <div className="flex flex-col gap-3">
                      <textarea
                        rows={5}
                        value={summaryVal}
                        onChange={(e) => setSummaryVal(e.target.value)}
                        placeholder="Write a professional summary about yourself..."
                        className="w-full border border-[#e0e0e0] rounded-[8px] px-4 py-3 text-[14px] outline-none focus:border-[#263291] resize-none text-[#333]"
                      />
                      <div className="flex gap-2">
                        <button type="button" onClick={saveSummary} className="flex items-center gap-1.5 bg-[#263291] text-white text-[13px] font-bold px-5 py-2 rounded-[7px] hover:bg-[#1e2875] transition-colors">
                          <Check className="w-4 h-4" /> Save
                        </button>
                        <button type="button" onClick={() => setEditingSummary(false)} className="text-[13px] font-semibold text-[#555] border border-[#e0e0e0] px-4 py-2 rounded-[7px] hover:bg-gray-50 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className={cn("text-[14px] leading-relaxed", summaryVal ? "text-[#444]" : "text-[#aaa] italic")}>
                      {summaryVal || "Add a professional summary to help employers understand your background and goals."}
                    </p>
                  )}
                </Section>
              </div>

              {/* ── Work Experience ── */}
              <div ref={(el) => { sectionRefs.current["work"] = el; }}>
                <Section
                  id="work"
                  title="Work Experience"
                  gain={pendingGain("Work Experience")}
                  onAdd={() => {
                    setWorkForm({ company: "", role: "", start_month: "", start_year: "", end_month: "", end_year: "", is_current: false, description: "" });
                    setAddingWork(true);
                    setEditWorkIdx(null);
                  }}
                >
                  {workExperiences.length === 0 && !addingWork && (
                    <p className="text-[13px] text-[#aaa] italic">No work experience added yet.</p>
                  )}
                  <div className="flex flex-col gap-4">
                    {workExperiences.map((we, idx) => (
                      <div key={idx} className={cn("border border-[#eaeaea] rounded-[10px] p-4", editWorkIdx === idx ? "border-[#263291] bg-[#f8f9ff]" : "bg-white")}>
                        {editWorkIdx === idx ? (
                          <WorkExperienceForm
                            form={workForm}
                            setForm={setWorkForm}
                            onSave={() => {
                              const updated = [...workExperiences];
                              updated[idx] = workForm;
                              saveWorkExperiences(updated);
                            }}
                            onCancel={() => setEditWorkIdx(null)}
                          />
                        ) : (
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-[8px] bg-[#eef1ff] border border-[#c7cef5] flex items-center justify-center shrink-0">
                                <Briefcase className="w-5 h-5 text-[#263291]" />
                              </div>
                              <div>
                                <p className="text-[14px] font-bold text-[#111]">{we.role || "Role"}</p>
                                <p className="text-[13px] font-semibold text-[#263291]">{we.company || "Company"}</p>
                                <p className="text-[12px] text-[#888] mt-0.5">
                                  {[we.start_month, we.start_year].filter(Boolean).join(" ")}
                                  {(we.start_month || we.start_year) ? " – " : ""}
                                  {we.is_current ? "Present" : [we.end_month, we.end_year].filter(Boolean).join(" ")}
                                </p>
                                {we.description && <p className="text-[13px] text-[#555] mt-1.5 leading-relaxed">{we.description}</p>}
                              </div>
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button type="button" onClick={() => { setWorkForm(we); setEditWorkIdx(idx); setAddingWork(false); }} className="p-1.5 rounded-[6px] text-[#263291] hover:bg-[#eef1ff] transition-colors">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button type="button" onClick={() => saveWorkExperiences(workExperiences.filter((_, i) => i !== idx))} className="p-1.5 rounded-[6px] text-[#eb212d] hover:bg-red-50 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    {addingWork && (
                      <div className="border border-[#263291] rounded-[10px] p-4 bg-[#f8f9ff]">
                        <WorkExperienceForm
                          form={workForm}
                          setForm={setWorkForm}
                          onSave={() => saveWorkExperiences([...workExperiences, workForm])}
                          onCancel={() => setAddingWork(false)}
                        />
                      </div>
                    )}
                  </div>
                </Section>
              </div>

              {/* ── Education ── */}
              <div ref={(el) => { sectionRefs.current["education"] = el; }}>
                <Section
                  id="education"
                  title="Education"
                  gain={pendingGain("Education")}
                  onAdd={() => {
                    setEduForm({ level: "", degree: "", field_of_study: "", university: "", passing_year: "", currently_attending: false, percentage_cgpa: "" });
                    setAddingEdu(true);
                    setEditEduIdx(null);
                  }}
                >
                  {educations.length === 0 && !addingEdu && (
                    <p className="text-[13px] text-[#aaa] italic">No education details added yet.</p>
                  )}
                  <div className="flex flex-col gap-4">
                    {educations.map((edu, idx) => (
                      <div key={idx} className={cn("border border-[#eaeaea] rounded-[10px] p-4", editEduIdx === idx ? "border-[#263291] bg-[#f8f9ff]" : "bg-white")}>
                        {editEduIdx === idx ? (
                          <EducationForm
                            form={eduForm}
                            setForm={setEduForm}
                            onSave={() => {
                              const updated = [...educations];
                              updated[idx] = eduForm;
                              saveEducations(updated);
                            }}
                            onCancel={() => setEditEduIdx(null)}
                          />
                        ) : (
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-[8px] bg-[#eef1ff] border border-[#c7cef5] flex items-center justify-center shrink-0">
                                <Bookmark className="w-5 h-5 text-[#263291]" />
                              </div>
                              <div>
                                <p className="text-[14px] font-bold text-[#111]">{edu.degree || edu.level || "Degree"}</p>
                                {edu.field_of_study && <p className="text-[13px] text-[#555]">{edu.field_of_study}</p>}
                                <p className="text-[12px] font-semibold text-[#263291]">{edu.university || "Institution"}</p>
                                <p className="text-[12px] text-[#888] mt-0.5">
                                  {edu.currently_attending ? "Currently Attending" : edu.passing_year}
                                  {edu.percentage_cgpa ? ` · ${edu.percentage_cgpa}` : ""}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button type="button" onClick={() => { setEduForm(edu); setEditEduIdx(idx); setAddingEdu(false); }} className="p-1.5 rounded-[6px] text-[#263291] hover:bg-[#eef1ff] transition-colors">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button type="button" onClick={() => saveEducations(educations.filter((_, i) => i !== idx))} className="p-1.5 rounded-[6px] text-[#eb212d] hover:bg-red-50 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {addingEdu && (
                      <div className="border border-[#263291] rounded-[10px] p-4 bg-[#f8f9ff]">
                        <EducationForm
                          form={eduForm}
                          setForm={setEduForm}
                          onSave={() => saveEducations([...educations, eduForm])}
                          onCancel={() => setAddingEdu(false)}
                        />
                      </div>
                    )}
                  </div>
                </Section>
              </div>

              {/* ── Certificates & Patents ── */}
              <div ref={(el) => { sectionRefs.current["certificates"] = el; }}>
                <Section
                  id="certificates"
                  title="Certificates & Patents"
                  gain={pendingGain("Certificates & Patents")}
                  onAdd={() => {
                    setCertForm({ name: "", issuer: "", issue_year: "", expiry_year: "", url: "" });
                    setAddingCert(true);
                    setEditCertIdx(null);
                  }}
                >
                  {certificates.length === 0 && !addingCert && (
                    <p className="text-[13px] text-[#aaa] italic">No certificates added yet.</p>
                  )}
                  <div className="flex flex-col gap-4">
                    {certificates.map((cert, idx) => (
                      <div key={idx} className={cn("border border-[#eaeaea] rounded-[10px] p-4", editCertIdx === idx ? "border-[#263291] bg-[#f8f9ff]" : "bg-white")}>
                        {editCertIdx === idx ? (
                          <CertificateForm
                            form={certForm}
                            setForm={setCertForm}
                            onSave={() => { const u = [...certificates]; u[idx] = certForm; saveCertificates(u); }}
                            onCancel={() => setEditCertIdx(null)}
                          />
                        ) : (
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[14px] font-bold text-[#111]">{cert.name || "Certificate"}</p>
                              <p className="text-[12px] text-[#555]">{cert.issuer}</p>
                              <p className="text-[12px] text-[#888] mt-0.5">
                                {cert.issue_year}{cert.expiry_year ? ` – ${cert.expiry_year}` : ""}
                              </p>
                              {cert.url && (
                                <a href={cert.url} target="_blank" rel="noopener noreferrer" className="text-[12px] text-[#263291] hover:underline flex items-center gap-1 mt-1">
                                  <ExternalLink className="w-3 h-3" /> View Certificate
                                </a>
                              )}
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button type="button" onClick={() => { setCertForm(cert); setEditCertIdx(idx); setAddingCert(false); }} className="p-1.5 rounded-[6px] text-[#263291] hover:bg-[#eef1ff] transition-colors">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button type="button" onClick={() => saveCertificates(certificates.filter((_, i) => i !== idx))} className="p-1.5 rounded-[6px] text-[#eb212d] hover:bg-red-50 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {addingCert && (
                      <div className="border border-[#263291] rounded-[10px] p-4 bg-[#f8f9ff]">
                        <CertificateForm
                          form={certForm}
                          setForm={setCertForm}
                          onSave={() => saveCertificates([...certificates, certForm])}
                          onCancel={() => setAddingCert(false)}
                        />
                      </div>
                    )}
                  </div>
                </Section>
              </div>

              {/* ── Skills ── */}
              <div ref={(el) => { sectionRefs.current["skills"] = el; }}>
                <Section id="skills" title="Skills" onEdit={() => setEditingSkills(!editingSkills)} editing={editingSkills}>
                  {editingSkills ? (
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap gap-2 mb-2">
                        {skillsList.map((s) => (
                          <TagChip key={s} label={s} onRemove={() => setSkillsList(skillsList.filter((x) => x !== s))} />
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          value={skillsInput}
                          onChange={(e) => setSkillsInput(e.target.value)}
                          onKeyDown={(e) => {
                            if ((e.key === "Enter" || e.key === ",") && skillsInput.trim()) {
                              e.preventDefault();
                              const newSkill = skillsInput.trim().replace(/,$/, "");
                              if (newSkill && !skillsList.includes(newSkill)) setSkillsList([...skillsList, newSkill]);
                              setSkillsInput("");
                            }
                          }}
                          placeholder="Type a skill and press Enter"
                          className="flex-1 border border-[#e0e0e0] rounded-[7px] px-3 py-2 text-[13px] outline-none focus:border-[#263291]"
                        />
                        <button type="button" onClick={() => {
                          const s = skillsInput.trim();
                          if (s && !skillsList.includes(s)) setSkillsList([...skillsList, s]);
                          setSkillsInput("");
                        }} className="bg-[#eef1ff] text-[#263291] px-3 py-2 rounded-[7px] text-[13px] font-semibold hover:bg-[#dde3ff] transition-colors">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex gap-2 mt-1">
                        <button type="button" onClick={saveSkills} className="flex items-center gap-1.5 bg-[#263291] text-white text-[13px] font-bold px-5 py-2 rounded-[7px] hover:bg-[#1e2875] transition-colors">
                          <Check className="w-4 h-4" /> Save
                        </button>
                        <button type="button" onClick={() => setEditingSkills(false)} className="text-[13px] font-semibold text-[#555] border border-[#e0e0e0] px-4 py-2 rounded-[7px] hover:bg-gray-50 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    skillsList.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {skillsList.map((s) => <TagChip key={s} label={s} />)}
                      </div>
                    ) : (
                      <p className="text-[13px] text-[#aaa] italic">No skills added yet.</p>
                    )
                  )}
                </Section>
              </div>

              {/* ── References ── */}
              <div ref={(el) => { sectionRefs.current["references"] = el; }}>
                <Section
                  id="references"
                  title="References"
                  gain={pendingGain("References")}
                  onAdd={() => {
                    setRefForm({ name: "", company: "", role: "", email: "", phone: "" });
                    setAddingRef(true);
                    setEditRefIdx(null);
                  }}
                >
                  {referencesData.length === 0 && !addingRef && (
                    <p className="text-[13px] text-[#aaa] italic">No references added yet.</p>
                  )}
                  <div className="flex flex-col gap-4">
                    {referencesData.map((ref, idx) => (
                      <div key={idx} className={cn("border border-[#eaeaea] rounded-[10px] p-4", editRefIdx === idx ? "border-[#263291] bg-[#f8f9ff]" : "bg-white")}>
                        {editRefIdx === idx ? (
                          <ReferenceForm
                            form={refForm}
                            setForm={setRefForm}
                            onSave={() => { const u = [...referencesData]; u[idx] = refForm; saveReferences(u); }}
                            onCancel={() => setEditRefIdx(null)}
                          />
                        ) : (
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[14px] font-bold text-[#111]">{ref.name || "Reference"}</p>
                              <p className="text-[12px] font-semibold text-[#263291]">{ref.role}{ref.company ? ` at ${ref.company}` : ""}</p>
                              <div className="flex gap-4 mt-1">
                                {ref.email && <p className="text-[12px] text-[#888]">{ref.email}</p>}
                                {ref.phone && <p className="text-[12px] text-[#888]">{ref.phone}</p>}
                              </div>
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button type="button" onClick={() => { setRefForm(ref); setEditRefIdx(idx); setAddingRef(false); }} className="p-1.5 rounded-[6px] text-[#263291] hover:bg-[#eef1ff] transition-colors">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button type="button" onClick={() => saveReferences(referencesData.filter((_, i) => i !== idx))} className="p-1.5 rounded-[6px] text-[#eb212d] hover:bg-red-50 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {addingRef && (
                      <div className="border border-[#263291] rounded-[10px] p-4 bg-[#f8f9ff]">
                        <ReferenceForm
                          form={refForm}
                          setForm={setRefForm}
                          onSave={() => saveReferences([...referencesData, refForm])}
                          onCancel={() => setAddingRef(false)}
                        />
                      </div>
                    )}
                  </div>
                </Section>
              </div>

              {/* ── Achievements ── */}
              <div ref={(el) => { sectionRefs.current["achievements"] = el; }}>
                <Section
                  id="achievements"
                  title="Achievements"
                  gain={pendingGain("Achievements")}
                  onAdd={() => {
                    setAchForm({ title: "", description: "", year: "" });
                    setAddingAch(true);
                    setEditAchIdx(null);
                  }}
                >
                  {achievementsData.length === 0 && !addingAch && (
                    <p className="text-[13px] text-[#aaa] italic">No achievements added yet.</p>
                  )}
                  <div className="flex flex-col gap-4">
                    {achievementsData.map((ach, idx) => (
                      <div key={idx} className={cn("border border-[#eaeaea] rounded-[10px] p-4", editAchIdx === idx ? "border-[#263291] bg-[#f8f9ff]" : "bg-white")}>
                        {editAchIdx === idx ? (
                          <AchievementForm
                            form={achForm}
                            setForm={setAchForm}
                            onSave={() => { const u = [...achievementsData]; u[idx] = achForm; saveAchievements(u); }}
                            onCancel={() => setEditAchIdx(null)}
                          />
                        ) : (
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[14px] font-bold text-[#111]">{ach.title || "Achievement"}</p>
                              {ach.year && <p className="text-[12px] text-[#888]">{ach.year}</p>}
                              {ach.description && <p className="text-[13px] text-[#555] mt-1">{ach.description}</p>}
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button type="button" onClick={() => { setAchForm(ach); setEditAchIdx(idx); setAddingAch(false); }} className="p-1.5 rounded-[6px] text-[#263291] hover:bg-[#eef1ff] transition-colors">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button type="button" onClick={() => saveAchievements(achievementsData.filter((_, i) => i !== idx))} className="p-1.5 rounded-[6px] text-[#eb212d] hover:bg-red-50 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {addingAch && (
                      <div className="border border-[#263291] rounded-[10px] p-4 bg-[#f8f9ff]">
                        <AchievementForm
                          form={achForm}
                          setForm={setAchForm}
                          onSave={() => saveAchievements([...achievementsData, achForm])}
                          onCancel={() => setAddingAch(false)}
                        />
                      </div>
                    )}
                  </div>
                </Section>
              </div>

              {/* ── Preferences ── */}
              <div ref={(el) => { sectionRefs.current["preferences"] = el; }}>
                <Section id="preferences" title="Preferences" onEdit={() => setEditingPreferences(!editingPreferences)} editing={editingPreferences}>
                  {editingPreferences ? (
                    <div className="flex flex-col gap-4">
                      {(
                        [
                          { label: "Departments", list: prefDepts, setList: setPrefDepts, key: "dept" as const },
                          { label: "Job Titles", list: prefTitles, setList: setPrefTitles, key: "title" as const },
                          { label: "Locations", list: prefLocs, setList: setPrefLocs, key: "loc" as const },
                          { label: "Industries", list: prefInds, setList: setPrefInds, key: "ind" as const },
                          { label: "Sub-Industries", list: prefSubInds, setList: setPrefSubInds, key: "sub" as const },
                        ] as const
                      ).map(({ label, list, setList, key }) => (
                        <div key={key}>
                          <p className="text-[12px] font-bold text-[#888] uppercase tracking-wide mb-1.5">{label}</p>
                          <div className="flex flex-wrap gap-1.5 mb-2">
                            {list.map((item) => (
                              <TagChip key={item} label={item} onRemove={() => setList(list.filter((x) => x !== item))} />
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <input
                              value={prefInput[key]}
                              onChange={(e) => setPrefInput({ ...prefInput, [key]: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && prefInput[key].trim()) {
                                  e.preventDefault();
                                  const v = prefInput[key].trim();
                                  if (!list.includes(v)) setList([...list, v]);
                                  setPrefInput({ ...prefInput, [key]: "" });
                                }
                              }}
                              placeholder={`Add ${label.toLowerCase()}`}
                              className="flex-1 border border-[#e0e0e0] rounded-[7px] px-3 py-1.5 text-[13px] outline-none focus:border-[#263291]"
                            />
                            <button type="button" onClick={() => {
                              const v = prefInput[key].trim();
                              if (v && !list.includes(v)) setList([...list, v]);
                              setPrefInput({ ...prefInput, [key]: "" });
                            }} className="bg-[#eef1ff] text-[#263291] px-3 py-1.5 rounded-[7px] text-[13px] font-semibold hover:bg-[#dde3ff] transition-colors">
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                      <div className="flex gap-2 mt-2">
                        <button type="button" onClick={savePreferences} className="flex items-center gap-1.5 bg-[#263291] text-white text-[13px] font-bold px-5 py-2 rounded-[7px] hover:bg-[#1e2875] transition-colors">
                          <Check className="w-4 h-4" /> Save
                        </button>
                        <button type="button" onClick={() => setEditingPreferences(false)} className="text-[13px] font-semibold text-[#555] border border-[#e0e0e0] px-4 py-2 rounded-[7px] hover:bg-gray-50 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {[
                        { label: "Departments", list: prefDepts },
                        { label: "Job Titles", list: prefTitles },
                        { label: "Locations", list: prefLocs },
                        { label: "Industries", list: prefInds },
                        { label: "Sub-Industries", list: prefSubInds },
                      ].map(({ label, list }) => (
                        <div key={label} className="flex items-start gap-3">
                          <span className="text-[12px] font-bold text-[#888] w-[120px] shrink-0 pt-0.5">{label}</span>
                          {list.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {list.map((item) => <TagChip key={item} label={item} />)}
                            </div>
                          ) : (
                            <span className="text-[12px] text-[#aaa] italic">Not specified</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </Section>
              </div>

              {/* ── Travel Information ── */}
              <div ref={(el) => { sectionRefs.current["travel"] = el; }}>
                <Section
                  id="travel"
                  title="Travel Information"
                  gain={pendingGain("Travel Information")}
                  onEdit={() => setEditingTravel(!editingTravel)}
                  editing={editingTravel}
                >
                  {editingTravel ? (
                    <div className="flex flex-col gap-4">
                      <div>
                        <p className="text-[13px] font-semibold text-[#444] mb-2">Do you have a valid passport?</p>
                        <div className="flex gap-4">
                          {["Yes", "No"].map((opt) => (
                            <label key={opt} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="passport"
                                checked={opt === "Yes" ? travelForm.has_passport : !travelForm.has_passport}
                                onChange={() => setTravelForm({ ...travelForm, has_passport: opt === "Yes" })}
                                className="w-4 h-4 accent-[#263291]"
                              />
                              <span className="text-[14px] text-[#333]">{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[13px] font-semibold text-[#444] mb-2">Willingness to travel?</p>
                        <select
                          value={travelForm.willing_to_travel}
                          onChange={(e) => setTravelForm({ ...travelForm, willing_to_travel: e.target.value })}
                          className="border border-[#e0e0e0] rounded-[7px] px-3 py-2 text-[13px] text-[#333] outline-none focus:border-[#263291] bg-white w-[220px]"
                        >
                          <option value="">Select option</option>
                          {TRAVEL_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={saveTravel} className="flex items-center gap-1.5 bg-[#263291] text-white text-[13px] font-bold px-5 py-2 rounded-[7px] hover:bg-[#1e2875] transition-colors">
                          <Check className="w-4 h-4" /> Save
                        </button>
                        <button type="button" onClick={() => setEditingTravel(false)} className="text-[13px] font-semibold text-[#555] border border-[#e0e0e0] px-4 py-2 rounded-[7px] hover:bg-gray-50 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] font-semibold text-[#888] w-[160px]">Valid Passport</span>
                        <span className="text-[13px] text-[#333]">{travelForm.has_passport ? "Yes" : "No"}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] font-semibold text-[#888] w-[160px]">Willing to Travel</span>
                        <span className="text-[13px] text-[#333]">{travelForm.willing_to_travel || "Not specified"}</span>
                      </div>
                    </div>
                  )}
                </Section>
              </div>

              {/* ── Social Links ── */}
              <div ref={(el) => { sectionRefs.current["social"] = el; }}>
                <Section
                  id="social"
                  title="Social Links"
                  gain={pendingGain("Social Links")}
                  onEdit={() => setEditingSocial(!editingSocial)}
                  editing={editingSocial}
                >
                  {editingSocial ? (
                    <div className="flex flex-col gap-3">
                      {[
                        { key: "linkedin" as const, label: "LinkedIn", placeholder: "https://linkedin.com/in/..." },
                        { key: "github" as const, label: "GitHub", placeholder: "https://github.com/..." },
                        { key: "twitter" as const, label: "Twitter / X", placeholder: "https://twitter.com/..." },
                        { key: "website" as const, label: "Portfolio Website", placeholder: "https://yoursite.com" },
                        { key: "instagram" as const, label: "Instagram", placeholder: "https://instagram.com/..." },
                      ].map(({ key, label, placeholder }) => (
                        <div key={key} className="flex items-center gap-3">
                          <span className="text-[13px] font-semibold text-[#555] w-[160px] shrink-0">{label}</span>
                          <input
                            value={socialForm[key] || ""}
                            onChange={(e) => setSocialForm({ ...socialForm, [key]: e.target.value })}
                            placeholder={placeholder}
                            className="flex-1 border border-[#e0e0e0] rounded-[7px] px-3 py-2 text-[13px] outline-none focus:border-[#263291]"
                          />
                        </div>
                      ))}
                      <div className="flex gap-2 mt-2">
                        <button type="button" onClick={saveSocial} className="flex items-center gap-1.5 bg-[#263291] text-white text-[13px] font-bold px-5 py-2 rounded-[7px] hover:bg-[#1e2875] transition-colors">
                          <Check className="w-4 h-4" /> Save
                        </button>
                        <button type="button" onClick={() => setEditingSocial(false)} className="text-[13px] font-semibold text-[#555] border border-[#e0e0e0] px-4 py-2 rounded-[7px] hover:bg-gray-50 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {[
                        { key: "linkedin", label: "LinkedIn", Icon: Globe },
                        { key: "github", label: "GitHub", Icon: Globe },
                        { key: "twitter", label: "Twitter / X", Icon: Globe },
                        { key: "website", label: "Portfolio", Icon: Globe },
                        { key: "instagram", label: "Instagram", Icon: Globe },
                      ].map(({ key, label, Icon }) => {
                        const val = socialLinks[key as keyof SocialLinks];
                        if (!val && !editingSocial) return null;
                        return (
                          <div key={key} className="flex items-center gap-3">
                            <Icon className="w-4 h-4 text-[#263291] shrink-0" />
                            <span className="text-[12px] font-semibold text-[#888] w-[100px] shrink-0">{label}</span>
                            <a href={val} target="_blank" rel="noopener noreferrer" className="text-[13px] text-[#263291] hover:underline truncate">
                              {val}
                            </a>
                          </div>
                        );
                      })}
                      {!Object.values(socialLinks).some(Boolean) && (
                        <p className="text-[13px] text-[#aaa] italic">No social links added yet.</p>
                      )}
                    </div>
                  )}
                </Section>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-forms ─────────────────────────────────────────────────────────────────

const MONTHS_DISPLAY = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const YEARS_WORK_DISPLAY = Array.from({ length: new Date().getFullYear() - 1999 }, (_, i) => String(new Date().getFullYear() - i));
const YEARS_EDU_DISPLAY = Array.from({ length: new Date().getFullYear() - 1989 }, (_, i) => String(new Date().getFullYear() - i));
const EDU_LEVELS_DISPLAY = ["10th", "12th", "Graduation/Diploma", "Masters", "Doctorate/PhD"];

void MONTHS; void CURRENT_YEAR; void YEARS_WORK; void YEARS_EDU; void EDU_LEVELS;

function FormRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[12px] font-bold text-[#666] uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

function inputCls() {
  return "border border-[#e0e0e0] rounded-[7px] px-3 py-2 text-[13px] outline-none focus:border-[#263291] bg-white text-[#333]";
}

function FormButtons({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) {
  return (
    <div className="flex gap-2 pt-2">
      <button type="button" onClick={onSave} className="flex items-center gap-1.5 bg-[#263291] text-white text-[13px] font-bold px-5 py-2 rounded-[7px] hover:bg-[#1e2875] transition-colors">
        <Check className="w-4 h-4" /> Save
      </button>
      <button type="button" onClick={onCancel} className="text-[13px] font-semibold text-[#555] border border-[#e0e0e0] px-4 py-2 rounded-[7px] hover:bg-gray-50 transition-colors">
        Cancel
      </button>
    </div>
  );
}

function WorkExperienceForm({
  form, setForm, onSave, onCancel,
}: {
  form: WorkExperienceItem;
  setForm: (f: WorkExperienceItem) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <FormRow label="Company Name">
          <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g. Tata Motors" className={inputCls()} />
        </FormRow>
        <FormRow label="Role / Designation">
          <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. Production Engineer" className={inputCls()} />
        </FormRow>
      </div>
      <div className="grid grid-cols-4 gap-3">
        <FormRow label="Start Month">
          <select value={form.start_month} onChange={(e) => setForm({ ...form, start_month: e.target.value })} className={inputCls()}>
            <option value="">Month</option>
            {MONTHS_DISPLAY.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </FormRow>
        <FormRow label="Start Year">
          <select value={form.start_year} onChange={(e) => setForm({ ...form, start_year: e.target.value })} className={inputCls()}>
            <option value="">Year</option>
            {YEARS_WORK_DISPLAY.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </FormRow>
        <FormRow label="End Month">
          <select value={form.end_month} onChange={(e) => setForm({ ...form, end_month: e.target.value })} className={inputCls()} disabled={form.is_current}>
            <option value="">Month</option>
            {MONTHS_DISPLAY.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </FormRow>
        <FormRow label="End Year">
          <select value={form.end_year} onChange={(e) => setForm({ ...form, end_year: e.target.value })} className={inputCls()} disabled={form.is_current}>
            <option value="">Year</option>
            {YEARS_WORK_DISPLAY.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </FormRow>
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={form.is_current} onChange={(e) => setForm({ ...form, is_current: e.target.checked, end_month: "", end_year: "" })} className="w-4 h-4 accent-[#263291]" />
        <span className="text-[13px] text-[#444] font-medium">Currently working here</span>
      </label>
      <FormRow label="Description">
        <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your responsibilities..." className={cn(inputCls(), "resize-none")} />
      </FormRow>
      <FormButtons onSave={onSave} onCancel={onCancel} />
    </div>
  );
}

function EducationForm({
  form, setForm, onSave, onCancel,
}: {
  form: EducationItem;
  setForm: (f: EducationItem) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <FormRow label="Education Level">
        <div className="flex flex-wrap gap-2">
          {EDU_LEVELS_DISPLAY.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setForm({ ...form, level: lvl })}
              className={cn(
                "px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors",
                form.level === lvl ? "bg-[#263291] text-white border-[#263291]" : "border-[#e0e0e0] text-[#555] hover:border-[#263291]"
              )}
            >
              {lvl}
            </button>
          ))}
        </div>
      </FormRow>
      <div className="grid grid-cols-2 gap-3">
        <FormRow label="Degree">
          <input value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} placeholder="e.g. B.E. Mechanical" className={inputCls()} />
        </FormRow>
        <FormRow label="Field of Study">
          <input value={form.field_of_study} onChange={(e) => setForm({ ...form, field_of_study: e.target.value })} placeholder="e.g. Mechanical Engineering" className={inputCls()} />
        </FormRow>
        <FormRow label="University / Board">
          <input value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} placeholder="e.g. GTU" className={inputCls()} />
        </FormRow>
        <FormRow label="Passing Year">
          <select value={form.passing_year} onChange={(e) => setForm({ ...form, passing_year: e.target.value })} className={inputCls()} disabled={form.currently_attending}>
            <option value="">Year</option>
            {YEARS_EDU_DISPLAY.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </FormRow>
      </div>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={form.currently_attending} onChange={(e) => setForm({ ...form, currently_attending: e.target.checked, passing_year: "" })} className="w-4 h-4 accent-[#263291]" />
          <span className="text-[13px] text-[#444] font-medium">Currently attending</span>
        </label>
        <div className="flex-1">
          <FormRow label="% / CGPA">
            <input value={form.percentage_cgpa} onChange={(e) => setForm({ ...form, percentage_cgpa: e.target.value })} placeholder="e.g. 8.5 CGPA" className={inputCls()} />
          </FormRow>
        </div>
      </div>
      <FormButtons onSave={onSave} onCancel={onCancel} />
    </div>
  );
}

function CertificateForm({
  form, setForm, onSave, onCancel,
}: {
  form: CertificateItem;
  setForm: (f: CertificateItem) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <FormRow label="Certificate Name">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. ISO 9001 Auditor" className={inputCls()} />
        </FormRow>
        <FormRow label="Issuing Organisation">
          <input value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} placeholder="e.g. Bureau Veritas" className={inputCls()} />
        </FormRow>
        <FormRow label="Issue Year">
          <input value={form.issue_year} onChange={(e) => setForm({ ...form, issue_year: e.target.value })} placeholder="e.g. 2022" className={inputCls()} />
        </FormRow>
        <FormRow label="Expiry Year (optional)">
          <input value={form.expiry_year} onChange={(e) => setForm({ ...form, expiry_year: e.target.value })} placeholder="e.g. 2025" className={inputCls()} />
        </FormRow>
      </div>
      <FormRow label="Certificate URL (optional)">
        <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." className={inputCls()} />
      </FormRow>
      <FormButtons onSave={onSave} onCancel={onCancel} />
    </div>
  );
}

function ReferenceForm({
  form, setForm, onSave, onCancel,
}: {
  form: ReferenceItem;
  setForm: (f: ReferenceItem) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <FormRow label="Reference Name">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" className={inputCls()} />
        </FormRow>
        <FormRow label="Company">
          <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" className={inputCls()} />
        </FormRow>
        <FormRow label="Role">
          <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. HR Manager" className={inputCls()} />
        </FormRow>
        <FormRow label="Email">
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@company.com" className={inputCls()} />
        </FormRow>
        <FormRow label="Phone">
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91-XXXXXXXXXX" className={inputCls()} />
        </FormRow>
      </div>
      <FormButtons onSave={onSave} onCancel={onCancel} />
    </div>
  );
}

function AchievementForm({
  form, setForm, onSave, onCancel,
}: {
  form: AchievementItem;
  setForm: (f: AchievementItem) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <FormRow label="Achievement Title">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Best Employee Award" className={inputCls()} />
        </FormRow>
        <FormRow label="Year">
          <input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="e.g. 2023" className={inputCls()} />
        </FormRow>
      </div>
      <FormRow label="Description">
        <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description..." className={cn(inputCls(), "resize-none")} />
      </FormRow>
      <FormButtons onSave={onSave} onCancel={onCancel} />
    </div>
  );
}
