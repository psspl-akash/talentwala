"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, UserCircle2, Eye, EyeOff, KeyRound, ChevronDown } from "lucide-react";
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
}

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [form, setForm] = useState<FormData>({ name: "", role: "", phone: "", email: "" });
  const [isAccountOwner, setIsAccountOwner] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  // Change password section
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState("");
  const [pwdErrors, setPwdErrors] = useState<Record<string, string>>({});
  const [pwdTouched, setPwdTouched] = useState<Record<string, boolean>>({});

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
    setFieldErrors((p) => ({ ...p, [field]: msg }));
    return msg;
  }

  // Load existing user data
  useEffect(() => {
    async function load() {
      const token = localStorage.getItem("tw_token");
      if (!token) { router.replace("/login"); return; }
      try {
        const res = await fetch(`${API_BASE}/api/employer/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) { setLoadError("Failed to load user."); return; }
        const users = await res.json();
        const user = users.find((u: { id: number }) => u.id === parseInt(id));
        if (!user) { setLoadError("User not found."); return; }
        setForm({
          name: user.name ?? "",
          role: user.role ?? "",
          phone: user.phone ?? "",
          email: user.email ?? "",
        });
        const perms: string[] = user.permissions ?? [];
        setPermissions(perms);
        setIsAccountOwner(ALL_PERM_KEYS.every((k) => perms.includes(k)));
      } catch {
        setLoadError("Cannot reach the server.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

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
    };
    setFieldErrors(newErrors);
    setTouched({ name: true, role: true, email: true, phone: true });
    return Object.values(newErrors).every((e) => !e);
  }

  async function handleChangePassword() {
    setPwdError(""); setPwdSuccess("");
    const newPwdErr = v.password(newPwd);
    const confirmPwdErr = v.confirmPassword(confirmPwd, newPwd);
    setPwdErrors({ new_password: newPwdErr, confirm_password: confirmPwdErr });
    setPwdTouched({ new_password: true, confirm_password: true });
    if (newPwdErr || confirmPwdErr) return;
    const token = localStorage.getItem("tw_token");
    if (!token) { router.replace("/login"); return; }
    setPwdSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/employer/users/${id}/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ new_password: newPwd, confirm_password: confirmPwd }),
      });
      const data = await res.json();
      if (!res.ok) { setPwdError(data.detail ?? "Failed to update password."); }
      else { setPwdSuccess("Password updated successfully."); setNewPwd(""); setConfirmPwd(""); }
    } catch {
      setPwdError("Cannot reach the server.");
    } finally {
      setPwdSaving(false);
    }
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
      const res = await fetch(`${API_BASE}/api/employer/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          role: form.role,
          permissions,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail ?? "Failed to update user."); }
      else { router.push("/employer/manage-user"); }
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-[14px] text-[#999]">Loading…</div>;
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <p className="text-[14px] text-[#555]">{loadError}</p>
        <button onClick={() => router.push("/employer/manage-user")} className="mt-3 text-[13px] text-[#263291] hover:underline cursor-pointer">
          ← Back to User List
        </button>
      </div>
    );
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

      <h1 className="text-[22px] font-bold text-[#1a1a1a] mb-6">Edit User</h1>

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
            className="mt-0.5 w-4 h-4 rounded border-[#d1d5db] cursor-pointer accent-[#263291]"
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

      {/* Change Password */}
      <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0] mb-5">
        <button
          type="button"
          onClick={() => { setShowChangePwd((p) => !p); setPwdError(""); setPwdSuccess(""); }}
          className="w-full flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-[#fafafa] transition-colors rounded-xl"
        >
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-4 h-4 text-[#263291]" />
            <span className="text-[14px] font-semibold text-[#1a1a1a]">Change Password</span>
          </div>
          <ChevronDown className={cn("w-4 h-4 text-[#888] transition-transform", showChangePwd && "rotate-180")} />
        </button>

        {showChangePwd && (
          <div className="px-6 pb-6 border-t border-[#f5f5f5]">
            <p className="text-[12px] text-[#999] mt-4 mb-4">
              Set a new password for this user. They can then log in with their email and this password.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
              <div>
                <label className={labelCls}>New Password {req}</label>
                <div className={cn(
                  "relative border-b transition-colors",
                  pwdTouched.new_password && pwdErrors.new_password ? "border-[#eb212d] bg-[#fff5f5]" : "border-[#e5e7eb] focus-within:border-[#263291]"
                )}>
                  <input
                    type={showNewPwd ? "text" : "password"}
                    value={newPwd}
                    onChange={(e) => { setNewPwd(e.target.value); if (pwdErrors.new_password) setPwdErrors((p) => ({ ...p, new_password: "" })); }}
                    onBlur={() => { setPwdTouched((p) => ({ ...p, new_password: true })); const msg = v.password(newPwd); setPwdErrors((p) => ({ ...p, new_password: msg })); }}
                    placeholder="Min. 6 characters"
                    className="w-full pr-8 py-2.5 text-[14px] text-[#333] outline-none bg-transparent placeholder:text-[#bbb]"
                  />
                  <button type="button" onClick={() => setShowNewPwd((p) => !p)}
                    className="absolute right-0 bottom-2.5 text-[#aaa] hover:text-[#555] cursor-pointer">
                    {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {pwdTouched.new_password && <ErrorText msg={pwdErrors.new_password} />}
              </div>
              <div>
                <label className={labelCls}>Confirm New Password {req}</label>
                <div className={cn(
                  "relative border-b transition-colors",
                  pwdTouched.confirm_password && pwdErrors.confirm_password ? "border-[#eb212d] bg-[#fff5f5]" : "border-[#e5e7eb] focus-within:border-[#263291]"
                )}>
                  <input
                    type={showConfirmPwd ? "text" : "password"}
                    value={confirmPwd}
                    onChange={(e) => { setConfirmPwd(e.target.value); if (pwdErrors.confirm_password) setPwdErrors((p) => ({ ...p, confirm_password: "" })); }}
                    onBlur={() => { setPwdTouched((p) => ({ ...p, confirm_password: true })); const msg = v.confirmPassword(confirmPwd, newPwd); setPwdErrors((p) => ({ ...p, confirm_password: msg })); }}
                    placeholder="Repeat new password"
                    className="w-full pr-8 py-2.5 text-[14px] text-[#333] outline-none bg-transparent placeholder:text-[#bbb]"
                  />
                  <button type="button" onClick={() => setShowConfirmPwd((p) => !p)}
                    className="absolute right-0 bottom-2.5 text-[#aaa] hover:text-[#555] cursor-pointer">
                    {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {pwdTouched.confirm_password && <ErrorText msg={pwdErrors.confirm_password} />}
              </div>
            </div>
            {pwdError && (
              <p className="text-[13px] text-[#eb212d] mb-3">{pwdError}</p>
            )}
            {pwdSuccess && (
              <p className="text-[13px] text-green-600 mb-3">{pwdSuccess}</p>
            )}
            <button
              type="button"
              onClick={handleChangePassword}
              disabled={pwdSaving}
              className="bg-[#263291] text-white text-[13px] font-semibold px-5 py-2 rounded-lg hover:bg-[#1d2577] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {pwdSaving ? "Updating…" : "Update Password"}
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="bg-[#eb212d] text-white text-[14px] font-semibold px-7 py-2.5 rounded-lg hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer"
        >
          {submitting ? "Saving…" : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/employer/manage-user")}
          disabled={submitting}
          className="text-[14px] text-[#999] hover:text-[#555] transition-colors cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
