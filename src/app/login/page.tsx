"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Eye, EyeOff } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { cn } from "@/lib/utils";
import { v } from "@/lib/validators";
import { ErrorText, inputBorderCls } from "@/components/ui/ErrorText";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type Tab = "employer" | "candidate";

// ─────────────────────────────────────────────────────────────────────────────
// Captcha hook — always server-driven
// ─────────────────────────────────────────────────────────────────────────────
interface Captcha {
  token: string;
  value: string;
  loading: boolean;
  error: boolean;
}

function useCaptcha() {
  const [captcha, setCaptcha] = useState<Captcha>({ token: "", value: "", loading: true, error: false });

  const refresh = useCallback(async () => {
    setCaptcha((p) => ({ ...p, loading: true, error: false }));
    try {
      const res = await fetch(`${API_BASE}/api/captcha`);
      if (!res.ok) throw new Error();
      const data: { token: string; value: string } = await res.json();
      setCaptcha({ token: data.token, value: data.value, loading: false, error: false });
    } catch {
      setCaptcha({ token: "", value: "????", loading: false, error: true });
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { captcha, refresh };
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared UI pieces
// ─────────────────────────────────────────────────────────────────────────────
const baseInputCls =
  "w-full border-0 border-b py-2 text-[14px] text-[#333] outline-none focus:border-b-2 bg-transparent placeholder:text-[#aaaaaa] transition-all";

const labelCls = "block text-[13px] font-medium text-[#111] mb-1";

function CaptchaRow({
  captcha,
  value,
  onChange,
  onBlur,
  onRefresh,
  error,
}: {
  captcha: Captcha;
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  onRefresh: () => void;
  error?: string;
}) {
  return (
    <div>
      <label className={labelCls}>Enter Captcha</label>
      <div className="flex items-center gap-3">
        {/* Display box */}
        <div className="flex items-center gap-2 bg-[#f5f5f5] border border-[#dddddd] px-4 py-2 rounded-[4px] shrink-0 min-w-[110px]">
          {captcha.loading ? (
            <span className="font-mono text-[15px] tracking-widest text-[#aaa] select-none">----</span>
          ) : captcha.error ? (
            <span className="text-[12px] text-[#eb212d]">Server offline</span>
          ) : (
            <span className="font-mono text-[16px] font-bold tracking-[6px] select-none text-[#333]">
              {captcha.value}
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            className="ml-1 text-[#888] hover:text-[#263291] transition-colors cursor-pointer"
            title="Refresh captcha"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Input */}
        <input
          type="text"
          inputMode="numeric"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder="Enter captcha"
          maxLength={4}
          required
          disabled={captcha.error}
          className={cn(baseInputCls, inputBorderCls(!!error), "flex-1")}
        />
      </div>
      {captcha.error && (
        <p className="text-[11px] text-[#eb212d] mt-1">
          Backend not reachable. Start the FastAPI server and{" "}
          <button type="button" onClick={onRefresh} className="underline cursor-pointer">retry</button>.
        </p>
      )}
      <ErrorText msg={error} />
    </div>
  );
}

function Alert({ type, message }: { type: "error" | "success"; message: string }) {
  if (!message) return null;
  return (
    <div
      className={cn(
        "text-[13px] rounded-[5px] px-4 py-3 leading-5",
        type === "error"
          ? "bg-red-50 text-[#eb212d] border border-red-200"
          : "bg-green-50 text-green-700 border border-green-200"
      )}
    >
      {message}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Employer form
// ─────────────────────────────────────────────────────────────────────────────
function EmployerForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [captchaInput, setCaptchaInput] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { captcha, refresh } = useCaptcha();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  function touch(field: string) {
    setTouched((p) => ({ ...p, [field]: true }));
  }

  function validateField(field: string, value: string) {
    let msg = "";
    if (field === "email") msg = v.email(value);
    else if (field === "password") msg = v.required(value, "Password");
    else if (field === "captchaInput") msg = v.captcha(value);
    setErrors((p) => ({ ...p, [field]: msg }));
    return msg;
  }

  function clearFieldError(field: string) {
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  }

  const handleRefresh = () => {
    refresh();
    setCaptchaInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validate all fields
    const emailErr = v.email(email);
    const passwordErr = v.required(password, "Password");
    const captchaErr = v.captcha(captchaInput);
    const newErrors = { email: emailErr, password: passwordErr, captchaInput: captchaErr };
    setErrors(newErrors);
    setTouched({ email: true, password: true, captchaInput: true });

    if (emailErr || passwordErr || captchaErr) {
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

    if (captcha.error) { setError("Captcha unavailable — backend is not running."); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/employer/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          captcha_token: captcha.token,
          captcha_input: captchaInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail ?? "Login failed. Please try again.");
        handleRefresh();
      } else {
        localStorage.setItem("tw_token", data.access_token);
        localStorage.setItem("tw_user_type", data.user_type);
        localStorage.setItem("tw_user_name", data.name);
        localStorage.setItem("tw_user_permissions", (data.permissions ?? []).join(","));
        localStorage.setItem("tw_is_sub_user", data.is_sub_user ? "true" : "false");
        setSuccess(`Welcome back, ${data.name}! Redirecting…`);
        setTimeout(() => router.push("/employer/dashboard"), 1200);
      }
    } catch {
      setError("Cannot reach the server. Make sure the FastAPI backend is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {/* Email */}
      <div data-error={!!(touched.email && errors.email)}>
        <label className={labelCls}>
          Email Address <span className="text-[#eb212d]">*</span>
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); clearFieldError("email"); }}
          onBlur={() => { touch("email"); validateField("email", email); }}
          placeholder="Enter email"
          required
          className={cn(baseInputCls, inputBorderCls(!!(touched.email && errors.email)))}
        />
        {touched.email && <ErrorText msg={errors.email} />}
      </div>

      {/* Password */}
      <div data-error={!!(touched.password && errors.password)}>
        <div className="flex justify-between items-center mb-1">
          <label className={labelCls}>
            Password <span className="text-[#eb212d]">*</span>
          </label>
          <button type="button" className="text-[12px] text-[#263291] hover:underline cursor-pointer">
            Forgot Password?
          </button>
        </div>
        <div className="relative">
          <input
            type={showPwd ? "text" : "password"}
            value={password}
            onChange={(e) => { setPassword(e.target.value); clearFieldError("password"); }}
            onBlur={() => { touch("password"); validateField("password", password); }}
            placeholder="Your password"
            required
            className={cn(baseInputCls, inputBorderCls(!!(touched.password && errors.password)), "pr-8")}
          />
          <button
            type="button"
            onClick={() => setShowPwd((p) => !p)}
            className="absolute right-0 bottom-2 text-[#888] hover:text-[#263291] cursor-pointer"
          >
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {touched.password && <ErrorText msg={errors.password} />}
      </div>

      {/* Captcha */}
      <CaptchaRow
        captcha={captcha}
        value={captchaInput}
        onChange={(val) => { setCaptchaInput(val); clearFieldError("captchaInput"); }}
        onBlur={() => { touch("captchaInput"); validateField("captchaInput", captchaInput); }}
        onRefresh={handleRefresh}
        error={touched.captchaInput ? errors.captchaInput : undefined}
      />

      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      <button
        type="submit"
        disabled={loading || captcha.loading || captcha.error}
        className="w-full bg-[#eb212d] text-white rounded-[5px] py-3 text-[15px] font-semibold hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer"
      >
        {loading ? "Logging in…" : "Login"}
      </button>

      <p className="text-[13px] text-[#666] text-center">
        New to talentwale.com?{" "}
        <a href="/employer-signup" className="text-[#263291] font-medium hover:underline">
          Create an employer account
        </a>
      </p>
    </form>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Candidate form
// ─────────────────────────────────────────────────────────────────────────────
function CandidateForm() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { captcha, refresh } = useCaptcha();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  function touch(field: string) {
    setTouched((p) => ({ ...p, [field]: true }));
  }

  function validateField(field: string, value: string) {
    let msg = "";
    if (field === "phone") msg = v.phone(value);
    else if (field === "captchaInput") msg = v.captcha(value);
    setErrors((p) => ({ ...p, [field]: msg }));
    return msg;
  }

  function clearFieldError(field: string) {
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  }

  const handleRefresh = () => {
    refresh();
    setCaptchaInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const phoneErr = v.phone(phone);
    const captchaErr = v.captcha(captchaInput);
    const newErrors = { phone: phoneErr, captchaInput: captchaErr };
    setErrors(newErrors);
    setTouched({ phone: true, captchaInput: true });

    if (phoneErr || captchaErr) {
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
    if (captcha.error) { setError("Captcha unavailable — backend is not running."); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/candidate/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          captcha_token: captcha.token,
          captcha_input: captchaInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail ?? "Login failed. Please try again.");
        handleRefresh();
      } else {
        localStorage.setItem("tw_token", data.access_token);
        localStorage.setItem("tw_user_type", data.user_type);
        localStorage.setItem("tw_user_name", data.name);
        setSuccess(`Welcome, ${data.name}! Redirecting…`);
        setTimeout(() => router.push("/candidate/dashboard"), 1200);
      }
    } catch {
      setError("Cannot reach the server. Make sure the FastAPI backend is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {/* Phone */}
      <div data-error={!!(touched.phone && errors.phone)}>
        <label className={labelCls}>
          Enter your mobile number <span className="text-[#eb212d]">*</span>
        </label>
        <div className={cn(
          "flex items-center border-b transition-all",
          touched.phone && errors.phone
            ? "border-[#eb212d] bg-[#fff5f5]"
            : "border-[#dddddd] focus-within:border-b-2 focus-within:border-[#263291]"
        )}>
          <span className="flex items-center gap-1 pr-3 border-r border-[#dddddd] shrink-0 py-2">
            <span className="text-[20px] leading-none">🇮🇳</span>
            <span className="text-[13px] text-[#333] ml-1">+91</span>
          </span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
              clearFieldError("phone");
            }}
            onBlur={() => { touch("phone"); validateField("phone", phone); }}
            placeholder="Enter phone number"
            required
            maxLength={10}
            className="flex-1 pl-3 py-2 text-[14px] text-[#333] border-0 outline-none bg-transparent placeholder:text-[#aaaaaa]"
          />
        </div>
        {touched.phone && <ErrorText msg={errors.phone} />}
      </div>

      {/* Captcha */}
      <CaptchaRow
        captcha={captcha}
        value={captchaInput}
        onChange={(val) => { setCaptchaInput(val); clearFieldError("captchaInput"); }}
        onBlur={() => { touch("captchaInput"); validateField("captchaInput", captchaInput); }}
        onRefresh={handleRefresh}
        error={touched.captchaInput ? errors.captchaInput : undefined}
      />

      {/* Terms */}
      <p className="text-[11px] text-[#666] leading-[18px]">
        By clicking &quot;Submit&quot;, you agree to Talentwale&apos;s{" "}
        <a href="#" className="text-[#263291] hover:underline">Terms</a>,{" "}
        <a href="#" className="text-[#263291] hover:underline">Privacy Policy</a>,{" "}
        <a href="#" className="text-[#263291] hover:underline">Data Protection &amp; Consent Policy</a>,
        and the DPDP Act, 2023, and consent to receive job alerts.
      </p>

      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      <button
        type="submit"
        disabled={loading || captcha.loading || captcha.error}
        className="w-full bg-[#eb212d] text-white rounded-[5px] py-3 text-[15px] font-semibold hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer"
      >
        {loading ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Left banner — swaps per tab
// ─────────────────────────────────────────────────────────────────────────────
function LeftBanner({ tab }: { tab: Tab }) {
  const isEmployer = tab === "employer";
  return (
    <div className="hidden xl:flex flex-col items-center justify-center">
      <h1 className="text-[36px] font-bold text-[#263291] text-center mb-10 leading-tight">
        {isEmployer ? "Industrial Hiring. Simplified." : "Jobs for Freshers & Professionals"}
      </h1>
      <div className="relative flex items-center justify-center w-full max-w-[400px] mx-auto min-h-[300px]">
        {isEmployer ? (
          <>
            <img src="/images/form-icons/form-banner-employer.png" alt="Employer"
              className="w-[240px] mx-auto object-contain z-10 relative" />
            <img src="/images/form-icons/form-image-find-candidate.png" alt="Find Candidate"
              className="absolute top-0 left-0 w-[120px] object-contain" />
            <img src="/images/form-icons/form-image-job-alerts.png" alt="Job Alerts"
              className="absolute top-1/2 -translate-y-1/2 left-0 w-[110px] object-contain" />
            <img src="/images/form-icons/form-image-trusted-job-posts.png" alt="Trusted Job Posts"
              className="absolute bottom-0 left-4 w-[120px] object-contain" />
            <img src="/images/form-icons/form-image-resume-access.png" alt="Resume Access"
              className="absolute bottom-0 right-0 w-[130px] object-contain" />
          </>
        ) : (
          <>
            <img src="/images/banner-image.png" alt="Jobs for Freshers and Professionals"
              className="w-[240px] mx-auto rounded-full object-cover z-10 relative" />
            <img src="/images/form-icons/form-image-industry.png" alt="Industry"
              className="absolute top-0 left-0 w-[120px] object-contain" />
            <img src="/images/form-icons/form-image-job-applications.png" alt="Job Applications"
              className="absolute top-1/2 -translate-y-1/2 left-0 w-[100px] object-contain" />
            <img src="/images/form-icons/form-image-verified-job.png" alt="Verified Job"
              className="absolute bottom-0 left-4 w-[120px] object-contain" />
            <img src="/images/form-icons/form-image-resume-upload.png" alt="Resume Upload"
              className="absolute bottom-0 right-0 w-[130px] object-contain" />
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function LoginPage() {
  const [tab, setTab] = useState<Tab>("candidate");
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    const userType = localStorage.getItem("tw_user_type");
    if (token && userType === "employer") {
      router.replace("/employer/dashboard");
    }
  }, [router]);

  return (
    <>
      <Navbar />
      <section
        className="min-h-[calc(100vh-76px)] flex items-center"
        style={{
          background:
            "linear-gradient(rgba(238,240,255,0.6) 0%, rgba(238,240,255,0.3) 50%, rgba(255,255,255,0) 100%)",
        }}
      >
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 items-center">
            <LeftBanner tab={tab} />

            {/* Login card */}
            <div className="flex items-center justify-center">
              <div className="w-full max-w-[460px] bg-white rounded-[10px] px-10 py-8 shadow-[0_4px_30px_rgba(38,50,145,0.12)]">
                <h2 className="text-[24px] font-semibold text-[#263291] text-center mb-5">
                  Login
                </h2>

                {/* Tab switcher */}
                <div className="flex justify-center mb-6 border-b border-[#dddddd]">
                  {(["employer", "candidate"] as Tab[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTab(t)}
                      className={cn(
                        "pb-3 px-6 text-[14px] font-medium border-b-2 -mb-px transition-colors cursor-pointer",
                        tab === t
                          ? "text-[#263291] border-[#263291]"
                          : "text-[#666666] border-transparent hover:text-[#263291]"
                      )}
                    >
                      {t === "employer" ? "I'm an Employer" : "I'm a Candidate"}
                    </button>
                  ))}
                </div>

                {tab === "employer" ? <EmployerForm /> : <CandidateForm />}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
