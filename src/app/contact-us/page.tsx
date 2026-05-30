"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckCircle, AlertCircle, Loader2, User, Mail, Phone, MessageSquare } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const SUBJECTS = ["General", "Technical Support", "Billing", "Partnership", "Other"];

export default function ContactUsPage() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", subject: "General", message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [apiError, setApiError] = useState("");

  const labelClass = "block text-[13px] font-bold text-[#334155] mb-2 tracking-wide";

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => { const n = { ...p }; delete n[name]; return n; });
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Full name is required.";
    else if (form.name.trim().length < 2) errs.name = "Name must be at least 2 characters.";
    if (!form.email.trim()) errs.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email address.";
    if (form.phone && !/^\d{10}$/.test(form.phone.replace(/\D/g, ""))) errs.phone = "Enter a valid 10-digit phone number.";
    if (!form.message.trim()) errs.message = "Please write your message.";
    else if (form.message.trim().length < 10) errs.message = "Message must be at least 10 characters.";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setApiError(""); setSuccess("");

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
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

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.replace(/\D/g, ""),
          subject: form.subject,
          message: form.message.trim(),
        }),
      });

      const data = await res.json().catch(() => ({})) as { message?: string; detail?: string };

      if (res.ok) {
        setSuccess(data.message ?? "Thank you! We'll get back to you within 24 hours.");
        setForm({ name: "", email: "", phone: "", subject: "General", message: "" });
      } else if (res.status === 429) {
        setApiError("Too many requests. Please wait a while before submitting again.");
      } else {
        setApiError(data.detail ?? "Something went wrong. Please try again.");
      }
    } catch {
      setApiError("Cannot reach the server. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = (hasErr: boolean) =>
    `w-full px-4 py-3 text-[14px] text-[#1e293b] border rounded-xl outline-none transition-all duration-300 placeholder:text-[#94a3b8] ${
      hasErr
        ? "border-[#eb212d] bg-[#fef2f2] focus:border-[#eb212d] focus:ring-4 focus:ring-[#eb212d]/10"
        : "border-[#e2e8f0] bg-[#f8fafc] hover:bg-white focus:border-[#263291] focus:ring-4 focus:ring-[#263291]/10"
    }`;

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="bg-[#263291] py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-[48px] font-normal text-white">Contact Us</h1>
            <p className="text-white/70 text-[16px] mt-3">We&apos;d love to hear from you. Send us a message and we&apos;ll respond within 24 hours.</p>
          </div>
        </section>

        {/* Form Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-8">

              {/* LEFT — Form Card */}
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] border border-[#f1f5f9]">
                <h2 className="text-[24px] font-semibold text-[#0f172a] mb-6">
                  Let&apos;s Get In Touch!
                </h2>

                {/* Success */}
                {success && (
                  <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-5">
                    <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <p className="text-[14px] text-green-700 font-medium">{success}</p>
                  </div>
                )}

                {/* API error */}
                {apiError && (
                  <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-[14px] text-red-700">{apiError}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Full Name */}
                  <div data-error={!!errors.name}>
                    <label htmlFor="name" className={labelClass}>
                      Full Name <span className="text-[#eb212d]">*</span>
                    </label>
                    <div className="relative group">
                      <User className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                      <input
                        id="name" type="text" name="name"
                        value={form.name} onChange={handleChange}
                        placeholder="Enter full name"
                        className={`${inputCls(!!errors.name)} pl-10`}
                      />
                    </div>
                    {errors.name && <p className="text-[12px] text-[#eb212d] mt-1.5 font-semibold flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.name}</p>}
                  </div>

                  {/* Email */}
                  <div data-error={!!errors.email}>
                    <label htmlFor="email" className={labelClass}>
                      Email Address <span className="text-[#eb212d]">*</span>
                    </label>
                    <div className="relative group">
                      <Mail className="absolute left-3.5 top-[14px] w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                      <input
                        id="email" type="email" name="email"
                        value={form.email} onChange={handleChange}
                        placeholder="Enter email address"
                        className={`${inputCls(!!errors.email)} pl-10`}
                      />
                    </div>
                    {errors.email && <p className="text-[12px] text-[#eb212d] mt-1.5 font-semibold flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.email}</p>}
                  </div>

                  {/* Phone */}
                  <div data-error={!!errors.phone}>
                    <label htmlFor="phone" className={labelClass}>
                      Phone Number
                    </label>
                    <div className={`flex items-center border rounded-xl transition-all duration-300 ${
                      errors.phone
                        ? "border-[#eb212d] bg-[#fef2f2]"
                        : "border-[#e2e8f0] bg-[#f8fafc] hover:bg-white focus-within:border-[#263291] focus-within:ring-4 focus-within:ring-[#263291]/10"
                    }`}>
                      <span className="flex items-center gap-1.5 px-3 border-r border-[#e2e8f0] shrink-0 py-3">
                        <Phone className="w-4 h-4 text-[#94a3b8]" />
                        <span className="text-[13px] text-[#334155]">🇮🇳 +91</span>
                      </span>
                      <input
                        id="phone" type="tel" name="phone"
                        value={form.phone} onChange={handleChange}
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        className="flex-1 pl-3 py-3 border-0 text-[14px] text-[#1e293b] outline-none bg-transparent placeholder:text-[#94a3b8]"
                      />
                    </div>
                    {errors.phone && <p className="text-[12px] text-[#eb212d] mt-1.5 font-semibold flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.phone}</p>}
                  </div>

                  {/* Subject */}
                  <div>
                    <label htmlFor="subject" className={labelClass}>Subject</label>
                    <select
                      id="subject" name="subject"
                      value={form.subject} onChange={handleChange}
                      className={`${inputCls(false)} cursor-pointer`}
                    >
                      {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  {/* Message */}
                  <div data-error={!!errors.message}>
                    <label htmlFor="message" className={labelClass}>
                      Message <span className="text-[#eb212d]">*</span>
                    </label>
                    <div className="relative group">
                      <MessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-[#94a3b8] group-focus-within:text-[#263291] pointer-events-none z-10 transition-colors" />
                      <textarea
                        id="message" name="message" rows={4}
                        value={form.message} onChange={handleChange}
                        placeholder="Write your message here…"
                        className={`${inputCls(!!errors.message)} pl-10 min-h-[100px] resize-none`}
                      />
                    </div>
                    {errors.message && <p className="text-[12px] text-[#eb212d] mt-1.5 font-semibold flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.message}</p>}
                    <p className="text-[11px] text-[#94a3b8] mt-1 text-right">{form.message.length} / 2000</p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !!success}
                    className="flex items-center gap-2 bg-[#263291] text-white rounded-xl px-8 py-3 text-[14px] font-semibold mt-2 hover:bg-[#1e2878] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? "Sending…" : success ? "Message Sent ✓" : "Send Message"}
                  </button>

                  <p className="text-[11px] text-[#94a3b8] mt-3">
                    Limited to 5 submissions per hour per IP to prevent spam.
                  </p>
                </form>
              </div>

              {/* RIGHT — Help Card */}
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] border border-[#f1f5f9] flex flex-col items-center justify-center text-center gap-5">
                <div className="w-24 h-24 rounded-full bg-[#263291] flex items-center justify-center">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none"
                    stroke="white" strokeWidth="1.5" aria-hidden="true">
                    <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
                  </svg>
                </div>

                <h3 className="text-[20px] font-semibold text-[#263291]">We&apos;re Here to Help!</h3>

                <p className="text-[14px] text-[#64748b] leading-6">
                  Our support team is available to help you with any questions or issues.
                </p>

                <div className="flex flex-col gap-3 w-full text-left mt-2">
                  {[
                    { label: "Response Time", value: "Within 24 hours" },
                    { label: "Support Hours", value: "Mon–Sat, 9 AM–6 PM" },
                    { label: "Email", value: "support@talentwale.com" },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex flex-col">
                      <span className="text-[11px] font-semibold text-[#94a3b8] uppercase tracking-wide">{label}</span>
                      <span className="text-[13px] text-[#334155]">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
