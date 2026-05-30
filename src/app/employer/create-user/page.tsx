"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserCircle2, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { v } from "@/lib/validators";
import { ErrorText, inputBorderCls } from "@/components/ui/ErrorText";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const inputCls =
  "w-full px-3 py-2.5 text-[14px] text-[#333] border-b border-[#e5e7eb] outline-none focus:border-[#263291] bg-transparent placeholder:text-[#bbb] transition-colors";
const labelCls = "block text-[13px] font-medium text-[#333] mb-1";
const req = <span className="text-[#eb212d] ml-0.5">*</span>;

const ROLES = [
  "HR Manager", "Recruiter", "Operations Manager", "Director",
  "CEO / Founder", "IT Manager", "Finance Manager", "Other",
];

const PERMISSIONS = [
  { key: "manage_subscription", label: "Manage Account Subscription", desc: "Can manage account subscription plan and credit card." },
  { key: "post_jobs",           label: "Post Jobs",                    desc: "Can post and edit their own jobs." },
  { key: "ai_manpower",         label: "AI Manpower",                  desc: "Can AI manpower for all users on the account." },
  { key: "view_all_jobs",       label: "View All Jobs and Candidates", desc: "Can view jobs and candidates for all users on the account." },
  { key: "access_resume_db",    label: "Access Resume Database",       desc: "Can view contact info or download resumes from the Resume Database." },
  { key: "access_users",        label: "Access User",                  desc: "Can view access user management for all users on the account." },
];

const ALL_PERM_KEYS = PERMISSIONS.map((p) => p.key);

interface FormData {
  name: string;
  role: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function CreateUserPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormData>({ name: "", role: "", phone: "", email: "", password: "", confirmPassword: "" });
  const [isAccountOwner, setIsAccountOwner] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  function set(f: keyof FormData, val: string) {
    setForm((p) => ({ ...p, [f]: val }));
    if (fieldErrors[f]) setFieldErrors((p) => ({ ...p, [f]: "" }));
  }

  function touch(field: string) {
    setTouched((p) => ({ ...p, [field]: true }));
  }

  function validateField(field: string, val: string) {
    let msg = "";
    if (field === "name") msg = v.name(val, "Name");
    else if (field === "email") msg = v.email(val);
    else if (field === "phone") msg = v.phone(val, false);
    else if (field === "password") msg = v.password(val);
    else if (field === "confirmPassword") msg = v.confirmPassword(val, form.password);
    setFieldErrors((p) => ({ ...p, [field]: msg }));
    return msg;
  }

  function toggleAccountOwner(checked: boolean) {
    setIsAccountOwner(checked);
    setPermissions(checked ? [...ALL_PERM_KEYS] : []);
  }

  function togglePermission(key: string, checked: boolean) {
    setPermissions((prev) =>
      checked ? [...prev, key] : prev.filter((k) => k !== key)
    );
    if (!checked) setIsAccountOwner(false);
  }

  function validateAll(): boolean {
    const newErrors: Record<string, string> = {
      name: v.name(form.name, "Name"),
      role: v.required(form.role, "Role"),
      email: v.email(form.email),
      phone: v.phone(form.phone, false),
      password: v.password(form.password),
      confirmPassword: v.confirmPassword(form.confirmPassword, form.password),
    };
    setFieldErrors(newErrors);
    setTouched({ name: true, role: true, email: true, phone: true, password: true, confirmPassword: true });
    return Object.values(newErrors).every((e) => !e);
  }

  async function submit() {
    setError("");
    if (!validateAll()) {
      setTimeout(() => {
        const firstError = document.querySelector('[data-error="true"]');
        if (firstError) {
          firstError.scrollIntoView({ behavior: "smooth", block: "center" });
          const input = firstError.querySelector("input, textarea, select") as HTMLElement | null;
          input?.focus();
        }
      }, 50);
      return;
    }
    const token = localStorage.getItem("tw_token");
    if (!token) { router.replace("/login"); return; }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/employer/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          role: form.role,
          permissions,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail ?? "Failed to create user."); }
      else { router.push("/employer/manage-user"); }
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-[900px]">
      {/* Back */}
      <button
        onClick={() => router.push("/employer/manage-user")}
        className="flex items-center gap-1.5 text-[13px] text-[#555] hover:text-[#263291] transition-colors mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to User List
      </button>

      <h1 className="text-[22px] font-bold text-[#1a1a1a] mb-6">Add User</h1>

      {/* Main card */}
      <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] p-8 mb-5">
        <div className="flex gap-10">
          {/* Avatar */}
          <div className="shrink-0 flex flex-col items-center gap-2">
            <div className="w-24 h-24 rounded-full bg-[#e9ecf5] flex items-center justify-center">
              <UserCircle2 className="w-14 h-14 text-[#c5cae9]" />
            </div>
            <p className="text-[12px] font-medium text-[#555] text-center">Profile Photo:</p>
            <p className="text-[11px] text-[#aaa] text-center leading-snug max-w-[120px]">
              Min. 100px wide (jpeg, jpg, or .png) and under 2MB
            </p>
          </div>

          {/* Fields */}
          <div className="flex-1 grid grid-cols-1 gap-5">
            <div data-error={!!(touched.name && fieldErrors.name)}>
              <label className={labelCls}>Your Full Name {req}</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                onBlur={() => { touch("name"); validateField("name", form.name); }}
                placeholder="Enter your full name"
                className={cn(inputCls, inputBorderCls(!!(touched.name && fieldErrors.name)))}
              />
              {touched.name && <ErrorText msg={fieldErrors.name} />}
            </div>
            <div data-error={!!(touched.role && fieldErrors.role)}>
              <label className={labelCls}>Your Current Role {req}</label>
              <select
                value={form.role}
                onChange={(e) => set("role", e.target.value)}
                onBlur={() => { touch("role"); validateField("role", form.role); }}
                className={cn(inputCls, inputBorderCls(!!(touched.role && fieldErrors.role)), "cursor-pointer")}
              >
                <option value="">Select your current role</option>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
              {touched.role && <ErrorText msg={fieldErrors.role} />}
            </div>
            <div data-error={!!(touched.phone && fieldErrors.phone)}>
              <label className={labelCls}>Phone Number (optional)</label>
              <p className="text-[11px] text-[#aaa] mb-1">Select country flag and enter phone number.</p>
              <div className={cn(
                "flex items-center gap-2 border-b pb-1",
                touched.phone && fieldErrors.phone ? "border-[#eb212d] bg-[#fff5f5]" : "border-[#e5e7eb]"
              )}>
                <span className="text-[18px]">🇮🇳</span>
                <span className="text-[14px] text-[#555]">+91</span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  onBlur={() => { touch("phone"); validateField("phone", form.phone); }}
                  placeholder="10-digit mobile number"
                  className="flex-1 outline-none text-[14px] text-[#333] placeholder:text-[#bbb] bg-transparent"
                />
              </div>
              {touched.phone && <ErrorText msg={fieldErrors.phone} />}
            </div>
            <div data-error={!!(touched.email && fieldErrors.email)}>
              <label className={labelCls}>Email Address {req}</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                onBlur={() => { touch("email"); validateField("email", form.email); }}
                placeholder="Enter email address"
                className={cn(inputCls, inputBorderCls(!!(touched.email && fieldErrors.email)))}
              />
              {touched.email && <ErrorText msg={fieldErrors.email} />}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div data-error={!!(touched.password && fieldErrors.password)}>
                <label className={labelCls}>Password {req}</label>
                <div className={cn(
                  "relative border-b transition-colors",
                  touched.password && fieldErrors.password ? "border-[#eb212d] bg-[#fff5f5]" : "border-[#e5e7eb] focus-within:border-[#263291]"
                )}>
                  <input
                    type={showPwd ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => set("password", e.target.value)}
                    onBlur={() => { touch("password"); validateField("password", form.password); }}
                    placeholder="Min. 6 characters"
                    className="w-full pr-8 py-2.5 text-[14px] text-[#333] outline-none bg-transparent placeholder:text-[#bbb]"
                  />
                  <button type="button" onClick={() => setShowPwd((p) => !p)}
                    className="absolute right-0 bottom-2.5 text-[#aaa] hover:text-[#555] cursor-pointer">
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {touched.password && <ErrorText msg={fieldErrors.password} />}
              </div>
              <div data-error={!!(touched.confirmPassword && fieldErrors.confirmPassword)}>
                <label className={labelCls}>Confirm Password {req}</label>
                <div className={cn(
                  "relative border-b transition-colors",
                  touched.confirmPassword && fieldErrors.confirmPassword ? "border-[#eb212d] bg-[#fff5f5]" : "border-[#e5e7eb] focus-within:border-[#263291]"
                )}>
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={(e) => set("confirmPassword", e.target.value)}
                    onBlur={() => { touch("confirmPassword"); validateField("confirmPassword", form.confirmPassword); }}
                    placeholder="Repeat password"
                    className="w-full pr-8 py-2.5 text-[14px] text-[#333] outline-none bg-transparent placeholder:text-[#bbb]"
                  />
                  <button type="button" onClick={() => setShowConfirm((p) => !p)}
                    className="absolute right-0 bottom-2.5 text-[#aaa] hover:text-[#555] cursor-pointer">
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {touched.confirmPassword && <ErrorText msg={fieldErrors.confirmPassword} />}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Permissions card */}
      <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] p-6 mb-5">
        {/* Account Owner */}
        <label className="flex items-start gap-3 cursor-pointer mb-5">
          <input
            type="checkbox"
            checked={isAccountOwner}
            onChange={(e) => toggleAccountOwner(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-[#d1d5db] text-[#263291] cursor-pointer accent-[#263291]"
          />
          <div>
            <p className="text-[14px] font-semibold text-[#1a1a1a]">Account Owner</p>
            <p className="text-[12px] text-[#888] mt-0.5">
              Can add and edit other users, and must have ALL permissions below.
            </p>
          </div>
        </label>

        {/* Individual permissions grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 pl-1">
          {PERMISSIONS.map(({ key, label, desc }) => (
            <label key={key} className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={permissions.includes(key)}
                onChange={(e) => togglePermission(key, e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[#d1d5db] cursor-pointer accent-[#263291]"
              />
              <div>
                <p className="text-[13px] font-medium text-[#333]">{label}</p>
                <p className="text-[12px] text-[#999] mt-0.5">{desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-[#eb212d] text-[13px] rounded-xl px-5 py-4 mb-5">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={submitting}
        className="bg-[#eb212d] text-white text-[14px] font-semibold px-7 py-2.5 rounded-lg hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer"
      >
        {submitting ? "Saving…" : "Save Changes"}
      </button>
    </div>
  );
}
