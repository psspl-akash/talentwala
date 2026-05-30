"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye, EyeOff, Check, UserCircle, Building2, Briefcase,
  Mail, Lock, Globe, User, ChevronDown,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { cn } from "@/lib/utils";
import { v } from "@/lib/validators";
import { ErrorText } from "@/components/ui/ErrorText";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ─── Design system (matches Post Job) ─────────────────────────────────────────

const getInputCls = (hasError?: boolean) => cn(
  "w-full px-4 py-3 text-[14px] text-[#1e293b] border rounded-xl outline-none transition-all duration-300 placeholder:text-[#94a3b8]",
  hasError
    ? "border-[#eb212d] bg-[#fef2f2] focus:border-[#eb212d] focus:ring-4 focus:ring-[#eb212d]/10"
    : "border-[#e2e8f0] bg-[#f8fafc] hover:bg-white focus:border-[#263291] focus:ring-4 focus:ring-[#263291]/10"
);

const labelCls = "block text-[13px] font-bold text-[#334155] mb-2 tracking-wide";

const steps = [
  { label: "Create Employer Account" },
  { label: "Register Company" },
  { label: "Post Your First Job" },
];

// ─── Step data interfaces ──────────────────────────────────────────────────

interface Step1Data {
  fullName: string;
  role: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

interface Step2Data {
  companyName: string;
  companyWebsite: string;
  industry: string;
  companySize: string;
}

interface Step3Data {
  jobTitle: string;
  jobLocation: string;
  jobType: string;
  salaryMin: string;
  salaryMax: string;
  skills: string;
  description: string;
}

// ─── Progress Step Indicator ───────────────────────────────────────────────

function StepCircle({ index, currentStep }: { index: number; currentStep: number }) {
  const stepNum = index + 1;
  const isCompleted = currentStep > stepNum;
  const isActive = currentStep === stepNum;

  if (isCompleted) {
    return (
      <div className="w-8 h-8 rounded-full bg-[#263291] flex items-center justify-center">
        <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
      </div>
    );
  }
  if (isActive) {
    return (
      <div className="w-8 h-8 rounded-full bg-[#263291] flex items-center justify-center">
        <span className="w-2 h-2 rounded-full bg-white" />
      </div>
    );
  }
  return <div className="w-8 h-8 rounded-full border-2 border-[#dddddd]" />;
}

function ProgressBar({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-start justify-center mb-10">
      {steps.map((step, index) => (
        <div key={index} className="flex items-center">
          <div className="flex flex-col items-center">
            <StepCircle index={index} currentStep={currentStep} />
            <span
              className={cn(
                "text-[12px] text-center mt-1 max-w-[90px]",
                currentStep === index + 1
                  ? "text-[#263291] font-medium"
                  : currentStep > index + 1
                  ? "text-[#263291]"
                  : "text-[#999999]"
              )}
            >
              {step.label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={cn(
                "flex-1 h-px self-center mx-2 w-20 max-w-[80px] mb-5",
                currentStep > index + 1 ? "bg-[#263291]" : "bg-[#dddddd]"
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Card Section ──────────────────────────────────────────────────────────

function Section({
  title,
  subtitle,
  icon: Icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-[#f1f5f9] p-6 md:p-8 hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.08)] transition-all duration-300 relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#263291] to-[#eb212d] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="flex items-start gap-4 mb-6 pb-5 border-b border-[#f1f5f9]">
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

// ─── Alert components ──────────────────────────────────────────────────────

function ErrorAlert({ msg }: { msg: string }) {
  return (
    <div className="text-[13px] rounded-xl px-4 py-3 leading-5 mt-4 bg-red-50 text-[#eb212d] border border-red-200">
      {msg}
    </div>
  );
}

function SuccessAlert({ msg }: { msg: string }) {
  return (
    <div className="text-[13px] rounded-xl px-4 py-3 leading-5 mt-4 bg-green-50 text-green-700 border border-green-200">
      {msg}
    </div>
  );
}

// ─── Scroll to first error ─────────────────────────────────────────────────

function scrollToFirstError() {
  setTimeout(() => {
    const firstError = document.querySelector('[data-error="true"]');
    if (firstError) {
      firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      const input = firstError.querySelector("input, textarea, select") as HTMLElement | null;
      input?.focus();
    }
  }, 50);
}

// ─── Main page ─────────────────────────────────────────────────────────────

export default function EmployerSignupPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [token, setToken] = useState("");

  // Step 1 state
  const [step1, setStep1] = useState<Step1Data>({
    fullName: "",
    role: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Step 1 errors & touched
  const [s1Errors, setS1Errors] = useState<Record<string, string>>({});
  const [s1Touched, setS1Touched] = useState<Record<string, boolean>>({});

  // Step 2 state
  const [step2, setStep2] = useState<Step2Data>({
    companyName: "",
    companyWebsite: "",
    industry: "",
    companySize: "",
  });
  const [s2Errors, setS2Errors] = useState<Record<string, string>>({});
  const [s2Touched, setS2Touched] = useState<Record<string, boolean>>({});

  // Step 3 state
  const [step3, setStep3] = useState<Step3Data>({
    jobTitle: "",
    jobLocation: "",
    jobType: "",
    salaryMin: "",
    salaryMax: "",
    skills: "",
    description: "",
  });
  const [s3Errors, setS3Errors] = useState<Record<string, string>>({});
  const [s3Touched, setS3Touched] = useState<Record<string, boolean>>({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function resetMessages() {
    setError("");
    setSuccess("");
  }

  // ── Step 1 helpers ─────────────────────────────────────────────────────────

  function touch1(field: string) {
    setS1Touched((p) => ({ ...p, [field]: true }));
  }

  function validateS1Field(field: string, val: string) {
    let msg = "";
    if (field === "fullName") msg = v.name(val, "Full Name");
    else if (field === "role") msg = v.required(val, "Role");
    else if (field === "email") msg = v.email(val);
    else if (field === "phone") msg = v.phone(val);
    else if (field === "password") msg = v.password(val);
    else if (field === "confirmPassword") msg = v.confirmPassword(val, step1.password);
    setS1Errors((p) => ({ ...p, [field]: msg }));
    return msg;
  }

  function clearS1Error(field: string) {
    if (s1Errors[field]) setS1Errors((p) => ({ ...p, [field]: "" }));
  }

  function handleStep1Change(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    if (name === "phone") {
      setStep1((p) => ({ ...p, phone: value.replace(/\D/g, "").slice(0, 10) }));
    } else {
      setStep1((p) => ({ ...p, [name]: value }));
    }
    clearS1Error(name);
  }

  function validateStep1(): boolean {
    const fields = ["fullName", "role", "email", "phone", "password", "confirmPassword"] as const;
    const newErrors: Record<string, string> = {};
    const newTouched: Record<string, boolean> = {};
    fields.forEach((f) => {
      newTouched[f] = true;
      let msg = "";
      if (f === "fullName") msg = v.name(step1.fullName, "Full Name");
      else if (f === "role") msg = v.required(step1.role, "Role");
      else if (f === "email") msg = v.email(step1.email);
      else if (f === "phone") msg = v.phone(step1.phone);
      else if (f === "password") msg = v.password(step1.password);
      else if (f === "confirmPassword") msg = v.confirmPassword(step1.confirmPassword, step1.password);
      newErrors[f] = msg;
    });
    setS1Errors(newErrors);
    setS1Touched(newTouched);
    return Object.values(newErrors).every((e) => !e);
  }

  async function handleStep1Submit(e: React.FormEvent) {
    e.preventDefault();
    resetMessages();
    if (!validateStep1()) { scrollToFirstError(); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/employer/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: step1.fullName.trim(),
          role: step1.role,
          email: step1.email,
          phone: step1.phone,
          password: step1.password,
          confirm_password: step1.confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail ?? "Signup failed. Please try again.");
      } else {
        localStorage.setItem("tw_token", data.access_token);
        localStorage.setItem("tw_user_type", data.user_type);
        localStorage.setItem("tw_user_name", data.name);
        setToken(data.access_token);
        setCurrentStep(2);
        resetMessages();
      }
    } catch {
      setError("Cannot reach the server. Make sure the FastAPI backend is running on port 8000.");
    } finally {
      setLoading(false);
    }
  }

  // ── Step 2 helpers ─────────────────────────────────────────────────────────

  function touch2(field: string) {
    setS2Touched((p) => ({ ...p, [field]: true }));
  }

  function validateS2Field(field: string, val: string) {
    let msg = "";
    if (field === "companyName") msg = v.minLen(val, 2, "Company name");
    else if (field === "companyWebsite") msg = v.url(val);
    else if (field === "industry") msg = v.required(val, "Industry");
    else if (field === "companySize") msg = v.required(val, "Company size");
    setS2Errors((p) => ({ ...p, [field]: msg }));
    return msg;
  }

  function clearS2Error(field: string) {
    if (s2Errors[field]) setS2Errors((p) => ({ ...p, [field]: "" }));
  }

  function handleStep2Change(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setStep2((p) => ({ ...p, [name]: value }));
    clearS2Error(name);
  }

  function validateStep2(): boolean {
    const newErrors: Record<string, string> = {
      companyName: v.minLen(step2.companyName, 2, "Company name"),
      companyWebsite: v.url(step2.companyWebsite),
      industry: v.required(step2.industry, "Industry"),
      companySize: v.required(step2.companySize, "Company size"),
    };
    setS2Errors(newErrors);
    setS2Touched({ companyName: true, companyWebsite: true, industry: true, companySize: true });
    return Object.values(newErrors).every((e) => !e);
  }

  async function handleStep2Submit(e: React.FormEvent) {
    e.preventDefault();
    resetMessages();
    if (!validateStep2()) { scrollToFirstError(); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/employer/company`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          company_name: step2.companyName.trim(),
          company_website: step2.companyWebsite.trim(),
          industry: step2.industry,
          company_size: step2.companySize,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail ?? "Failed to save company details.");
      } else {
        setCurrentStep(3);
        resetMessages();
      }
    } catch {
      setError("Cannot reach the server. Make sure the FastAPI backend is running on port 8000.");
    } finally {
      setLoading(false);
    }
  }

  // ── Step 3 helpers ─────────────────────────────────────────────────────────

  function touch3(field: string) {
    setS3Touched((p) => ({ ...p, [field]: true }));
  }

  function validateS3Field(field: string, val: string) {
    let msg = "";
    if (field === "jobTitle") msg = v.minLen(val, 3, "Job title");
    else if (field === "jobLocation") msg = v.required(val, "Location");
    else if (field === "jobType") msg = v.required(val, "Job type");
    else if (field === "description") msg = v.description(val, "Description", 30);
    else if (field === "salaryMin") msg = v.salary(val, "Min salary");
    else if (field === "salaryMax") msg = v.salary(val, "Max salary");
    setS3Errors((p) => ({ ...p, [field]: msg }));
    return msg;
  }

  function clearS3Error(field: string) {
    if (s3Errors[field]) setS3Errors((p) => ({ ...p, [field]: "" }));
  }

  function handleStep3Change(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setStep3((p) => ({ ...p, [name]: value }));
    clearS3Error(name);
  }

  function validateStep3(): boolean {
    const newErrors: Record<string, string> = {
      jobTitle: v.minLen(step3.jobTitle, 3, "Job title"),
      jobLocation: v.required(step3.jobLocation, "Location"),
      jobType: v.required(step3.jobType, "Job type"),
      description: v.description(step3.description, "Description", 30),
      salaryMin: v.salary(step3.salaryMin, "Min salary"),
      salaryMax: v.salary(step3.salaryMax, "Max salary"),
    };
    if (!newErrors.salaryMin && !newErrors.salaryMax && step3.salaryMin && step3.salaryMax) {
      if (Number(step3.salaryMin) >= Number(step3.salaryMax)) {
        newErrors.salaryMax = "Max salary must be greater than min salary.";
      }
    }
    setS3Errors(newErrors);
    setS3Touched({ jobTitle: true, jobLocation: true, jobType: true, description: true, salaryMin: true, salaryMax: true });
    return Object.values(newErrors).every((e) => !e);
  }

  async function handleStep3Submit(e: React.FormEvent) {
    e.preventDefault();
    resetMessages();
    if (!validateStep3()) { scrollToFirstError(); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/employer/job`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: step3.jobTitle.trim(),
          location: step3.jobLocation.trim(),
          job_type: step3.jobType,
          salary_min: step3.salaryMin.trim(),
          salary_max: step3.salaryMax.trim(),
          skills: step3.skills.trim(),
          description: step3.description.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail ?? "Failed to post job. Please try again.");
      } else {
        setSuccess("Job posted! Redirecting to homepage…");
        setTimeout(() => router.push("/employer/dashboard"), 1500);
      }
    } catch {
      setError("Cannot reach the server. Make sure the FastAPI backend is running on port 8000.");
    } finally {
      setLoading(false);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <>
      <Navbar />
      <section
        className="min-h-screen py-12 md:py-16"
        style={{
          background:
            "linear-gradient(rgba(238,240,255,0.5) 29%, rgba(238,240,255,0) 50%)",
        }}
      >
        <div className="container mx-auto px-4 max-w-2xl">
          <ProgressBar currentStep={currentStep} />

          {/* ── STEP 1 ─────────────────────────────────────────────────── */}
          {currentStep === 1 && (
            <Section
              title="Create Your Employer Account"
              subtitle="Start hiring top talent — it's free"
              icon={UserCircle}
            >
              <form onSubmit={handleStep1Submit} noValidate className="space-y-5">
                {/* Full Name */}
                <div data-error={!!(s1Touched.fullName && s1Errors.fullName)}>
                  <label className={labelCls}>
                    Full Name <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <input
                      type="text"
                      name="fullName"
                      value={step1.fullName}
                      onChange={handleStep1Change}
                      onBlur={() => { touch1("fullName"); validateS1Field("fullName", step1.fullName); }}
                      placeholder="Enter authorized company representative name"
                      className={cn(getInputCls(!!(s1Touched.fullName && s1Errors.fullName)), "pl-10")}
                    />
                  </div>
                  {s1Touched.fullName && <ErrorText msg={s1Errors.fullName} />}
                </div>

                {/* Role */}
                <div data-error={!!(s1Touched.role && s1Errors.role)}>
                  <label className={labelCls}>
                    Your Current Role/Designation <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <Briefcase className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <select
                      name="role"
                      value={step1.role}
                      onChange={handleStep1Change}
                      onBlur={() => { touch1("role"); validateS1Field("role", step1.role); }}
                      className={cn(getInputCls(!!(s1Touched.role && s1Errors.role)), "pl-10 pr-10 cursor-pointer")}
                    >
                      <option value="" disabled>Select your current role/designation</option>
                      <option value="HR Manager">HR Manager</option>
                      <option value="Recruiter">Recruiter</option>
                      <option value="Director/CEO">Director/CEO</option>
                      <option value="Operations Manager">Operations Manager</option>
                      <option value="Other">Other</option>
                    </select>
                    <ChevronDown className="absolute right-3.5 top-[14px] w-4 h-4 text-[#94a3b8] pointer-events-none" />
                  </div>
                  {s1Touched.role && <ErrorText msg={s1Errors.role} />}
                </div>

                {/* Email */}
                <div data-error={!!(s1Touched.email && s1Errors.email)}>
                  <label className={labelCls}>
                    Email Address <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <input
                      type="email"
                      name="email"
                      value={step1.email}
                      onChange={handleStep1Change}
                      onBlur={() => { touch1("email"); validateS1Field("email", step1.email); }}
                      placeholder="employer@companydomain.com"
                      className={cn(getInputCls(!!(s1Touched.email && s1Errors.email)), "pl-10")}
                    />
                  </div>
                  {s1Touched.email && <ErrorText msg={s1Errors.email} />}
                </div>

                {/* Phone */}
                <div data-error={!!(s1Touched.phone && s1Errors.phone)}>
                  <label className={labelCls}>
                    Phone Number <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className={cn(
                    "flex items-center border rounded-xl transition-all duration-300",
                    s1Touched.phone && s1Errors.phone
                      ? "border-[#eb212d] bg-[#fef2f2]"
                      : "border-[#e2e8f0] bg-[#f8fafc] hover:bg-white focus-within:border-[#263291] focus-within:ring-4 focus-within:ring-[#263291]/10"
                  )}>
                    <span className="flex items-center gap-1 px-3 border-r border-[#e2e8f0] shrink-0 py-3">
                      <span className="text-[20px] leading-none">🇮🇳</span>
                      <span className="text-[13px] text-[#333] ml-1">+91</span>
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      value={step1.phone}
                      onChange={handleStep1Change}
                      onBlur={() => { touch1("phone"); validateS1Field("phone", step1.phone); }}
                      placeholder="Enter phone number"
                      className="flex-1 pl-3 py-3 text-[14px] text-[#1e293b] border-0 outline-none bg-transparent placeholder:text-[#94a3b8]"
                      maxLength={10}
                    />
                  </div>
                  {s1Touched.phone && <ErrorText msg={s1Errors.phone} />}
                  <p className="text-[12px] text-[#64748b] mt-1">Select country flag and enter phone number.</p>
                </div>

                {/* Password */}
                <div data-error={!!(s1Touched.password && s1Errors.password)}>
                  <label className={labelCls}>
                    Password <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={step1.password}
                      onChange={handleStep1Change}
                      onBlur={() => { touch1("password"); validateS1Field("password", step1.password); }}
                      placeholder="Your password (min 6 characters)"
                      className={cn(getInputCls(!!(s1Touched.password && s1Errors.password)), "pl-10 pr-11")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3.5 top-[14px] text-[#94a3b8] hover:text-[#263291] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {s1Touched.password && <ErrorText msg={s1Errors.password} />}
                </div>

                {/* Confirm Password */}
                <div data-error={!!(s1Touched.confirmPassword && s1Errors.confirmPassword)}>
                  <label className={labelCls}>
                    Confirm Password <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={step1.confirmPassword}
                      onChange={handleStep1Change}
                      onBlur={() => { touch1("confirmPassword"); validateS1Field("confirmPassword", step1.confirmPassword); }}
                      placeholder="Confirm your password"
                      className={cn(getInputCls(!!(s1Touched.confirmPassword && s1Errors.confirmPassword)), "pl-10 pr-11")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((p) => !p)}
                      className="absolute right-3.5 top-[14px] text-[#94a3b8] hover:text-[#263291] cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {s1Touched.confirmPassword && <ErrorText msg={s1Errors.confirmPassword} />}
                </div>

                <p className="text-[12px] text-[#64748b] leading-5">
                  By clicking &ldquo;Get Started&rdquo;, you agree to the talentwale.com
                  Employer Terms of Use, Data Protection &amp; Consent Policy, Privacy Policy,
                  and the DPDP Act, 2023.
                </p>

                {error && <ErrorAlert msg={error} />}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#eb212d] text-white rounded-xl px-8 py-3 text-[15px] font-semibold hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Creating Account…" : "Get Started"}
                </button>

                <p className="text-[13px] text-[#64748b] text-center">
                  Already have an account?{" "}
                  <a href="/login" className="text-[#263291] font-semibold hover:underline">
                    Login here
                  </a>
                </p>
              </form>
            </Section>
          )}

          {/* ── STEP 2 ─────────────────────────────────────────────────── */}
          {currentStep === 2 && (
            <Section
              title="Register Your Company"
              subtitle="Tell us about your company so candidates can find you"
              icon={Building2}
            >
              <form onSubmit={handleStep2Submit} noValidate className="space-y-5">
                {/* Company Name */}
                <div data-error={!!(s2Touched.companyName && s2Errors.companyName)}>
                  <label className={labelCls}>
                    Company Name <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <Building2 className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <input
                      type="text"
                      name="companyName"
                      value={step2.companyName}
                      onChange={handleStep2Change}
                      onBlur={() => { touch2("companyName"); validateS2Field("companyName", step2.companyName); }}
                      placeholder="Enter your company name"
                      className={cn(getInputCls(!!(s2Touched.companyName && s2Errors.companyName)), "pl-10")}
                    />
                  </div>
                  {s2Touched.companyName && <ErrorText msg={s2Errors.companyName} />}
                </div>

                {/* Company Website */}
                <div data-error={!!(s2Touched.companyWebsite && s2Errors.companyWebsite)}>
                  <label className={labelCls}>Company Website</label>
                  <div className="relative group">
                    <Globe className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <input
                      type="url"
                      name="companyWebsite"
                      value={step2.companyWebsite}
                      onChange={handleStep2Change}
                      onBlur={() => { touch2("companyWebsite"); validateS2Field("companyWebsite", step2.companyWebsite); }}
                      placeholder="https://yourcompany.com"
                      className={cn(getInputCls(!!(s2Touched.companyWebsite && s2Errors.companyWebsite)), "pl-10")}
                    />
                  </div>
                  {s2Touched.companyWebsite && <ErrorText msg={s2Errors.companyWebsite} />}
                </div>

                {/* Industry */}
                <div data-error={!!(s2Touched.industry && s2Errors.industry)}>
                  <label className={labelCls}>
                    Industry / Sector <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <Briefcase className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <select
                      name="industry"
                      value={step2.industry}
                      onChange={handleStep2Change}
                      onBlur={() => { touch2("industry"); validateS2Field("industry", step2.industry); }}
                      className={cn(getInputCls(!!(s2Touched.industry && s2Errors.industry)), "pl-10 pr-10 cursor-pointer")}
                    >
                      <option value="" disabled>Select your industry</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Manufacturing">Manufacturing</option>
                      <option value="Healthcare & Pharma">Healthcare &amp; Pharma</option>
                      <option value="Finance & Banking">Finance &amp; Banking</option>
                      <option value="Retail & E-commerce">Retail &amp; E-commerce</option>
                      <option value="Education">Education</option>
                      <option value="Construction & Real Estate">Construction &amp; Real Estate</option>
                      <option value="Hospitality & Tourism">Hospitality &amp; Tourism</option>
                      <option value="Media & Entertainment">Media &amp; Entertainment</option>
                      <option value="Logistics & Supply Chain">Logistics &amp; Supply Chain</option>
                      <option value="Other">Other</option>
                    </select>
                    <ChevronDown className="absolute right-3.5 top-[14px] w-4 h-4 text-[#94a3b8] pointer-events-none" />
                  </div>
                  {s2Touched.industry && <ErrorText msg={s2Errors.industry} />}
                </div>

                {/* Company Size */}
                <div data-error={!!(s2Touched.companySize && s2Errors.companySize)}>
                  <label className={labelCls}>
                    Company Size <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <select
                      name="companySize"
                      value={step2.companySize}
                      onChange={handleStep2Change}
                      onBlur={() => { touch2("companySize"); validateS2Field("companySize", step2.companySize); }}
                      className={cn(getInputCls(!!(s2Touched.companySize && s2Errors.companySize)), "pl-10 pr-10 cursor-pointer")}
                    >
                      <option value="" disabled>Select number of employees</option>
                      <option value="1-10 employees">1–10 employees</option>
                      <option value="11-50 employees">11–50 employees</option>
                      <option value="51-200 employees">51–200 employees</option>
                      <option value="201-500 employees">201–500 employees</option>
                      <option value="501-1000 employees">501–1000 employees</option>
                      <option value="1000+ employees">1000+ employees</option>
                    </select>
                    <ChevronDown className="absolute right-3.5 top-[14px] w-4 h-4 text-[#94a3b8] pointer-events-none" />
                  </div>
                  {s2Touched.companySize && <ErrorText msg={s2Errors.companySize} />}
                </div>

                {error && <ErrorAlert msg={error} />}

                <div className="flex items-center gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-[#eb212d] text-white rounded-xl px-8 py-3 text-[15px] font-semibold hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "Saving…" : "Continue"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { resetMessages(); setCurrentStep(3); }}
                    className="text-[14px] text-[#64748b] hover:text-[#263291] transition-colors cursor-pointer"
                  >
                    Skip for now →
                  </button>
                </div>
              </form>
            </Section>
          )}

          {/* ── STEP 3 ─────────────────────────────────────────────────── */}
          {currentStep === 3 && (
            <Section
              title="Post Your First Job"
              subtitle="Attract the right candidates by filling in the job details below"
              icon={Briefcase}
            >
              <form onSubmit={handleStep3Submit} noValidate className="space-y-5">
                {/* Job Title */}
                <div data-error={!!(s3Touched.jobTitle && s3Errors.jobTitle)}>
                  <label className={labelCls}>
                    Job Title <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <Briefcase className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <input
                      type="text"
                      name="jobTitle"
                      value={step3.jobTitle}
                      onChange={handleStep3Change}
                      onBlur={() => { touch3("jobTitle"); validateS3Field("jobTitle", step3.jobTitle); }}
                      placeholder="e.g. Senior Software Engineer"
                      className={cn(getInputCls(!!(s3Touched.jobTitle && s3Errors.jobTitle)), "pl-10")}
                    />
                  </div>
                  {s3Touched.jobTitle && <ErrorText msg={s3Errors.jobTitle} />}
                </div>

                {/* Job Location */}
                <div data-error={!!(s3Touched.jobLocation && s3Errors.jobLocation)}>
                  <label className={labelCls}>
                    Job Location <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <Globe className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <input
                      type="text"
                      name="jobLocation"
                      value={step3.jobLocation}
                      onChange={handleStep3Change}
                      onBlur={() => { touch3("jobLocation"); validateS3Field("jobLocation", step3.jobLocation); }}
                      placeholder="e.g. Ahmedabad, Gujarat"
                      className={cn(getInputCls(!!(s3Touched.jobLocation && s3Errors.jobLocation)), "pl-10")}
                    />
                  </div>
                  {s3Touched.jobLocation && <ErrorText msg={s3Errors.jobLocation} />}
                </div>

                {/* Job Type */}
                <div data-error={!!(s3Touched.jobType && s3Errors.jobType)}>
                  <label className={labelCls}>
                    Job Type <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <div className="relative group">
                    <Briefcase className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                    <select
                      name="jobType"
                      value={step3.jobType}
                      onChange={handleStep3Change}
                      onBlur={() => { touch3("jobType"); validateS3Field("jobType", step3.jobType); }}
                      className={cn(getInputCls(!!(s3Touched.jobType && s3Errors.jobType)), "pl-10 pr-10 cursor-pointer")}
                    >
                      <option value="" disabled>Select job type</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                    <ChevronDown className="absolute right-3.5 top-[14px] w-4 h-4 text-[#94a3b8] pointer-events-none" />
                  </div>
                  {s3Touched.jobType && <ErrorText msg={s3Errors.jobType} />}
                </div>

                {/* Salary Range */}
                <div>
                  <label className={labelCls}>Salary Range (per month, INR)</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div data-error={!!(s3Touched.salaryMin && s3Errors.salaryMin)}>
                      <input
                        type="text"
                        name="salaryMin"
                        value={step3.salaryMin}
                        onChange={handleStep3Change}
                        onBlur={() => { touch3("salaryMin"); validateS3Field("salaryMin", step3.salaryMin); }}
                        placeholder="Min (e.g. 20000)"
                        className={getInputCls(!!(s3Touched.salaryMin && s3Errors.salaryMin))}
                      />
                      {s3Touched.salaryMin && <ErrorText msg={s3Errors.salaryMin} />}
                    </div>
                    <div data-error={!!(s3Touched.salaryMax && s3Errors.salaryMax)}>
                      <input
                        type="text"
                        name="salaryMax"
                        value={step3.salaryMax}
                        onChange={handleStep3Change}
                        onBlur={() => { touch3("salaryMax"); validateS3Field("salaryMax", step3.salaryMax); }}
                        placeholder="Max (e.g. 50000)"
                        className={getInputCls(!!(s3Touched.salaryMax && s3Errors.salaryMax))}
                      />
                      {s3Touched.salaryMax && <ErrorText msg={s3Errors.salaryMax} />}
                    </div>
                  </div>
                </div>

                {/* Key Skills */}
                <div>
                  <label className={labelCls}>Key Skills</label>
                  <input
                    type="text"
                    name="skills"
                    value={step3.skills}
                    onChange={handleStep3Change}
                    placeholder="e.g. React, Node.js, SQL (comma-separated)"
                    className={getInputCls(false)}
                  />
                </div>

                {/* Job Description */}
                <div data-error={!!(s3Touched.description && s3Errors.description)}>
                  <label className={labelCls}>
                    Job Description <span className="text-[#eb212d] ml-0.5 font-bold">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={step3.description}
                    onChange={handleStep3Change}
                    onBlur={() => { touch3("description"); validateS3Field("description", step3.description); }}
                    placeholder="Describe the responsibilities, requirements, and benefits…"
                    rows={5}
                    className={cn(getInputCls(!!(s3Touched.description && s3Errors.description)), "resize-none")}
                  />
                  {s3Touched.description && <ErrorText msg={s3Errors.description} />}
                </div>

                {error && <ErrorAlert msg={error} />}
                {success && <SuccessAlert msg={success} />}

                <div className="flex items-center gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-[#eb212d] text-white rounded-xl px-8 py-3 text-[15px] font-semibold hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "Posting Job…" : "Post Job"}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/employer/dashboard")}
                    className="text-[14px] text-[#64748b] hover:text-[#263291] transition-colors cursor-pointer"
                  >
                    Skip for now →
                  </button>
                </div>
              </form>
            </Section>
          )}
        </div>
      </section>
    </>
  );
}
