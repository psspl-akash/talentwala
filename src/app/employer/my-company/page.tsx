"use client";

import { useState, useEffect, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Building2, X, Bold, Italic, List, Save, Loader2, FileText, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { v } from "@/lib/validators";
import { ErrorText, inputBorderCls } from "@/components/ui/ErrorText";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const inputCls =
  "w-full px-0 py-2 text-[14px] text-[#333] border-b border-[#e0e0e0] outline-none focus:border-[#263291] bg-transparent placeholder:text-[#bbb] transition-colors";
const labelCls = "block text-[12px] font-medium text-[#555] mb-1";
const req = <span className="text-[#eb212d] ml-0.5">*</span>;

const INDUSTRIES = [
  "Plastic & Rubber", "Metal & Steel", "Automotive", "Textile & Garments",
  "Chemical & Pharmaceuticals", "Food & Beverages", "Electronics & Electrical",
  "Construction & Infrastructure", "Agriculture & Agro-processing",
  "Printing & Packaging", "Machinery & Equipment", "Information Technology",
  "Logistics & Supply Chain", "Other Manufacturing",
];

const SUB_INDUSTRY_MAP: Record<string, string[]> = {
  "Plastic & Rubber": [
    "Plastic Sheets, Films & Flexible Packaging",
    "Plastic Molding & Molded Components (Injection, Blow, Roto)",
    "PVC Pipes & Fittings", "Rubber Products", "Plastic Containers & Bottles",
  ],
  "Metal & Steel": [
    "Steel Fabrication", "Casting & Forging", "Sheet Metal", "Pipes & Tubes",
    "Fasteners & Hardware", "Wire & Wire Products",
  ],
  "Automotive": [
    "Auto Components", "Two-Wheeler Parts", "Four-Wheeler Parts",
    "EV Components", "Tyres & Tubes",
  ],
  "Chemical & Pharmaceuticals": [
    "Industrial Chemicals", "Agrochemicals", "Dyes & Pigments",
    "Pharmaceuticals", "Adhesives & Sealants",
  ],
};

const COMPANY_TYPES = ["MNC", "Large Enterprise", "SME", "Startup", "Government PSU", "Partnership", "Proprietorship"];

const COMPANY_SIZES = [
  "Company (1-5 employees)", "Company (6-10 employees)", "Company (11-25 employees)",
  "Company (26-50 employees)", "Company (51-200 employees)", "Company (201-500 employees)",
  "Company (500+ employees)",
];

// ─── Tag input ──────────────────────────────────────────────────────────────

function TagInput({
  tags,
  onChange,
  suggestions,
  placeholder,
}: {
  tags: string[];
  onChange: (t: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
}) {
  const [input, setInput] = useState("");
  const [showSugg, setShowSugg] = useState(false);

  function add(val: string) {
    const t = val.trim();
    if (t && !tags.includes(t)) onChange([...tags, t]);
    setInput(""); setShowSugg(false);
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(input); }
    else if (e.key === "Backspace" && !input && tags.length > 0) onChange(tags.slice(0, -1));
  }

  const filtered = suggestions?.filter(
    (s) => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)
  ) ?? [];

  return (
    <div className="relative">
      <div
        className="flex flex-wrap gap-1.5 px-0 py-1.5 border-b border-[#e0e0e0] focus-within:border-[#263291] transition-colors min-h-[36px] cursor-text"
        onClick={() => document.getElementById("tag-input")?.focus()}
      >
        {tags.map((t, i) => (
          <span key={i} className="flex items-center gap-1 bg-[#eef0fb] text-[#263291] text-[12px] font-medium px-2.5 py-0.5 rounded-full">
            {t}
            <button type="button" onClick={() => onChange(tags.filter((_, j) => j !== i))}
              className="hover:text-[#eb212d] cursor-pointer"><X className="w-3 h-3" /></button>
          </span>
        ))}
        <input
          id="tag-input"
          value={input}
          onChange={(e) => { setInput(e.target.value); setShowSugg(true); }}
          onKeyDown={onKey}
          onBlur={() => { setTimeout(() => setShowSugg(false), 150); if (input.trim()) add(input); }}
          onFocus={() => setShowSugg(true)}
          placeholder={tags.length === 0 ? (placeholder ?? "Type and press Enter") : "Add more…"}
          className="flex-1 min-w-[160px] outline-none text-[14px] text-[#333] placeholder:text-[#bbb] bg-transparent"
        />
      </div>
      {showSugg && filtered.length > 0 && (
        <div className="absolute left-0 top-full mt-1 w-full max-h-48 overflow-y-auto bg-white border border-[#e5e7eb] rounded-lg shadow-lg z-20">
          {filtered.map((s) => (
            <button key={s} type="button" onMouseDown={() => add(s)}
              className="w-full text-left px-4 py-2 text-[13px] text-[#333] hover:bg-[#f0f3ff] transition-colors">
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Section wrapper ─────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-none border-t border-[#e5e7eb]">
      <div className="px-6 py-3 bg-[#f5f6fb] border-b border-[#e5e7eb]">
        <h2 className="text-[13px] font-semibold text-[#263291] uppercase tracking-wide">{title}</h2>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

// ─── Form state ──────────────────────────────────────────────────────────────

interface FormData {
  companyName: string; email: string; website: string; location: string;
  industry: string; companyType: string; companySize: string; yearFounded: string;
  keyProducts: string; gstNumber: string; panNumber: string;
  headOfficeAddress: string; factoryAddress: string; aboutCompany: string;
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function MyCompanyPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormData>({
    companyName: "", email: "", website: "", location: "",
    industry: "", companyType: "", companySize: "", yearFounded: "",
    keyProducts: "", gstNumber: "", panNumber: "",
    headOfficeAddress: "", factoryAddress: "", aboutCompany: "",
  });
  const [subIndustries, setSubIndustries] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [bannerUrl, setBannerUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [gstCertUrl, setGstCertUrl] = useState("");
  const [panDocUrl, setPanDocUrl] = useState("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  function set(f: keyof FormData, val: string) {
    setForm((p) => ({ ...p, [f]: val }));
    // Clear field error on change
    if (fieldErrors[f]) setFieldErrors((p) => ({ ...p, [f]: "" }));
  }

  useEffect(() => {
    async function load() {
      const token = localStorage.getItem("tw_token");
      if (!token) { router.replace("/login"); return; }
      try {
        const res = await fetch(`${API_BASE}/api/employer/company`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const d = await res.json();
          setForm({
            companyName: d.company_name ?? "",
            email: d.email ?? "",
            website: d.company_website ?? "",
            location: d.location ?? "",
            industry: d.industry ?? "",
            companyType: d.company_type ?? "",
            companySize: d.company_size ?? "",
            yearFounded: d.year_founded ?? "",
            keyProducts: d.key_products ?? "",
            gstNumber: d.gst_number ?? "",
            panNumber: d.pan_number ?? "",
            headOfficeAddress: d.head_office_address ?? "",
            factoryAddress: d.factory_address ?? "",
            aboutCompany: d.about_company ?? "",
          });
          if (d.sub_industries) {
            setSubIndustries(d.sub_industries.split(",").map((s: string) => s.trim()).filter(Boolean));
          }
          if (d.banner_image) setBannerUrl(d.banner_image);
          if (d.logo_image) setLogoUrl(d.logo_image);
          if (d.gst_certificate) setGstCertUrl(d.gst_certificate);
          if (d.pan_document) setPanDocUrl(d.pan_document);
        }
      } catch { /* backend offline */ }
      finally { setLoading(false); }
    }
    load();
  }, [router]);

  function validateCompany(): boolean {
    const newErrors: Record<string, string> = {};
    const companyNameErr = v.minLen(form.companyName, 2, "Company name");
    if (companyNameErr) newErrors.companyName = companyNameErr;
    const websiteErr = v.url(form.website);
    if (websiteErr) newErrors.website = websiteErr;
    const yearErr = v.year(form.yearFounded, "Year founded");
    if (yearErr) newErrors.yearFounded = yearErr;
    const gstErr = v.gst(form.gstNumber);
    if (gstErr) newErrors.gstNumber = gstErr;
    const panErr = v.pan(form.panNumber);
    if (panErr) newErrors.panNumber = panErr;
    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function save() {
    setError(""); setSuccess("");
    if (!validateCompany()) {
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
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/employer/company-profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          company_name: form.companyName.trim(),
          company_website: form.website.trim(),
          location: form.location.trim(),
          industry: form.industry.trim(),
          sub_industries: subIndustries.join(","),
          company_type: form.companyType,
          company_size: form.companySize,
          year_founded: form.yearFounded.trim(),
          key_products: form.keyProducts.trim(),
          gst_number: form.gstNumber.trim(),
          pan_number: form.panNumber.trim(),
          head_office_address: form.headOfficeAddress.trim(),
          factory_address: form.factoryAddress.trim(),
          about_company: form.aboutCompany.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail ?? "Failed to save."); }
      else { setSuccess("Company profile saved successfully."); setTimeout(() => setSuccess(""), 3000); }
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadFile(file: File, field: string): Promise<string | null> {
    const token = localStorage.getItem("tw_token");
    if (!token) return null;
    setUploadingField(field);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${API_BASE}/api/employer/upload/${field}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail ?? "Upload failed."); return null; }
      return data.url as string;
    } catch {
      setError("Cannot reach the server.");
      return null;
    } finally {
      setUploadingField(null);
    }
  }

  const subSuggestions = SUB_INDUSTRY_MAP[form.industry] ?? [];

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-[14px] text-[#999]">Loading…</div>;
  }

  return (
    <div className="max-w-[1000px]">
      {/* Page header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="text-[22px] font-bold text-[#1a1a1a]">My Company</h1>
          <p className="text-[13px] text-[#888] mt-1">Edit the company information for your talentwale.com account.</p>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 bg-[#eb212d] text-white text-[13px] font-semibold px-5 py-2.5 rounded-lg hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer shrink-0"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 text-[13px] rounded-xl px-5 py-3">
          {success}
        </div>
      )}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-[#eb212d] text-[13px] rounded-xl px-5 py-3">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-[#e5e7eb] overflow-hidden">
        {/* Banner */}
        <div
          className="relative w-full h-32 border-b border-[#e5e7eb] cursor-pointer group overflow-hidden"
          style={bannerUrl ? { backgroundImage: `url(${API_BASE}${bannerUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : { background: "#f0f3ff" }}
          onClick={() => document.getElementById("banner-input")?.click()}
        >
          {uploadingField === "banner_image" ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60">
              <Loader2 className="w-8 h-8 text-[#263291] animate-spin" />
            </div>
          ) : (
            <div className={cn("absolute inset-0 flex flex-col items-center justify-center transition-opacity", bannerUrl ? "opacity-0 group-hover:opacity-100 bg-black/30" : "")}>
              <ImagePlus className={cn("w-8 h-8 mb-1.5 group-hover:scale-110 transition-transform", bannerUrl ? "text-white" : "text-[#263291]")} />
              <p className={cn("text-[13px] font-medium", bannerUrl ? "text-white" : "text-[#263291]")}>
                {bannerUrl ? "Change Banner Image" : "Add a Banner Image"}
              </p>
              <p className={cn("text-[11px] mt-0.5", bannerUrl ? "text-white/80" : "text-[#999]")}>Optimal dimensions: 1920 × 300</p>
            </div>
          )}
          <input
            id="banner-input"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const url = await uploadFile(file, "banner_image");
              if (url) setBannerUrl(url);
              e.target.value = "";
            }}
          />
        </div>

        {/* Basic Information */}
        <Section title="Basic Information">
          <div className="flex gap-6">
            {/* Logo */}
            <div
              className="shrink-0 w-[120px] flex flex-col items-center gap-2 cursor-pointer"
              onClick={() => document.getElementById("logo-input")?.click()}
            >
              <div className="relative w-[90px] h-[90px] rounded-lg border-2 border-dashed border-[#c5cae9] flex items-center justify-center bg-[#f5f6fb] hover:border-[#263291] transition-colors group overflow-hidden">
                {uploadingField === "logo_image" ? (
                  <Loader2 className="w-8 h-8 text-[#263291] animate-spin" />
                ) : logoUrl ? (
                  <>
                    <img src={`${API_BASE}${logoUrl}`} alt="Company logo" className="w-full h-full object-contain p-1" />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <ImagePlus className="w-5 h-5 text-white" />
                    </div>
                  </>
                ) : (
                  <Building2 className="w-8 h-8 text-[#c5cae9] group-hover:text-[#263291] transition-colors" />
                )}
              </div>
              <p className="text-[11px] font-medium text-[#555] text-center">Company Logo</p>
              <p className="text-[10px] text-[#aaa] text-center leading-snug">Min. 300px wide (.jpeg, .jpg, or .png) and under 2MB</p>
              <input
                id="logo-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await uploadFile(file, "logo_image");
                  if (url) setLogoUrl(url);
                  e.target.value = "";
                }}
              />
            </div>

            {/* Fields */}
            <div className="flex-1 grid grid-cols-1 gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div data-error={!!fieldErrors.companyName}>
                  <label className={labelCls}>Company Name {req}</label>
                  <input type="text" value={form.companyName} onChange={(e) => set("companyName", e.target.value)}
                    placeholder="Enter company name"
                    className={cn(inputCls, inputBorderCls(!!fieldErrors.companyName))} />
                  <ErrorText msg={fieldErrors.companyName} />
                </div>
                <div>
                  <label className={labelCls}>Email Address</label>
                  <input type="email" value={form.email} readOnly
                    className={cn(inputCls, "text-[#888] cursor-not-allowed")} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div data-error={!!fieldErrors.website}>
                  <label className={labelCls}>Company Website</label>
                  <input type="url" value={form.website} onChange={(e) => set("website", e.target.value)}
                    placeholder="Enter company website"
                    className={cn(inputCls, inputBorderCls(!!fieldErrors.website))} />
                  <ErrorText msg={fieldErrors.website} />
                </div>
                <div>
                  <label className={labelCls}>Location {req}</label>
                  <input type="text" value={form.location} onChange={(e) => set("location", e.target.value)}
                    placeholder="e.g. Bhopal, Madhya Pradesh, India" className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Industry {req}</label>
                <select value={form.industry} onChange={(e) => { set("industry", e.target.value); setSubIndustries([]); }}
                  className={cn(inputCls, "cursor-pointer")}>
                  <option value="">Select industry</option>
                  {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Sub-Industries</label>
                <TagInput
                  tags={subIndustries}
                  onChange={setSubIndustries}
                  suggestions={subSuggestions}
                  placeholder="Type or select sub-industries"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Company Type</label>
                  <select value={form.companyType} onChange={(e) => set("companyType", e.target.value)}
                    className={cn(inputCls, "cursor-pointer")}>
                    <option value="">Select type</option>
                    {COMPANY_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Company Size</label>
                  <select value={form.companySize} onChange={(e) => set("companySize", e.target.value)}
                    className={cn(inputCls, "cursor-pointer")}>
                    <option value="">Select size</option>
                    {COMPANY_SIZES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div data-error={!!fieldErrors.yearFounded}>
                  <label className={labelCls}>Year Founded</label>
                  <input type="text" value={form.yearFounded} onChange={(e) => set("yearFounded", e.target.value)}
                    placeholder="e.g. 2010"
                    className={cn(inputCls, inputBorderCls(!!fieldErrors.yearFounded))} maxLength={4} />
                  <ErrorText msg={fieldErrors.yearFounded} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Our Key Products</label>
                <input type="text" value={form.keyProducts} onChange={(e) => set("keyProducts", e.target.value)}
                  placeholder="e.g. Plastic sheets, HDPE pipes, Auto components…" className={inputCls} />
              </div>
            </div>
          </div>
        </Section>

        {/* Legal Information */}
        <Section title="Legal Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div data-error={!!fieldErrors.gstNumber}>
              <label className={labelCls}>Tax (GST/VAT) Number {req}</label>
              <div className="flex items-end gap-3">
                <input type="text" value={form.gstNumber} onChange={(e) => set("gstNumber", e.target.value)}
                  placeholder="e.g. 27AAACC1206D1ZV"
                  className={cn(inputCls, inputBorderCls(!!fieldErrors.gstNumber), "flex-1 uppercase")}
                  maxLength={15} />
                <button type="button"
                  className="shrink-0 mb-0.5 bg-[#263291] text-white text-[12px] font-semibold px-3 py-1.5 rounded-lg hover:bg-[#1d2577] transition-colors cursor-pointer whitespace-nowrap">
                  Fetch Details
                </button>
              </div>
            </div>
            <div>
              <label className={labelCls}>Upload GST Certificate</label>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <button type="button"
                  onClick={() => document.getElementById("gst-cert-input")?.click()}
                  disabled={uploadingField === "gst_certificate"}
                  className="text-[13px] text-[#263291] hover:underline cursor-pointer flex items-center gap-1 disabled:opacity-50">
                  {uploadingField === "gst_certificate" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "📎"} Choose File
                </button>
                {gstCertUrl ? (
                  <span className="flex items-center gap-1.5 text-[12px] text-[#555]">
                    <FileText className="w-3.5 h-3.5 text-[#263291]" />
                    <span className="truncate max-w-[160px]">{gstCertUrl.split("/").pop()}</span>
                    <a href={`${API_BASE}${gstCertUrl}`} target="_blank" rel="noreferrer"
                      className="text-[#263291] hover:underline flex items-center gap-0.5">
                      <ExternalLink className="w-3 h-3" /> View
                    </a>
                  </span>
                ) : (
                  <span className="text-[12px] text-[#aaa]">No file chosen</span>
                )}
                <input
                  id="gst-cert-input"
                  type="file"
                  accept=".pdf,image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadFile(file, "gst_certificate");
                    if (url) setGstCertUrl(url);
                    e.target.value = "";
                  }}
                />
              </div>
              <ErrorText msg={fieldErrors.gstNumber} />
            </div>
            <div data-error={!!fieldErrors.panNumber}>
              <label className={labelCls}>PAN Number {req}</label>
              <input type="text" value={form.panNumber} onChange={(e) => set("panNumber", e.target.value)}
                placeholder="e.g. ABCDE1234F"
                className={cn(inputCls, inputBorderCls(!!fieldErrors.panNumber), "uppercase")} maxLength={10} />
              <ErrorText msg={fieldErrors.panNumber} />
            </div>
            <div>
              <label className={labelCls}>Upload PAN Document</label>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <button type="button"
                  onClick={() => document.getElementById("pan-doc-input")?.click()}
                  disabled={uploadingField === "pan_document"}
                  className="text-[13px] text-[#263291] hover:underline cursor-pointer flex items-center gap-1 disabled:opacity-50">
                  {uploadingField === "pan_document" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "📎"} Choose File
                </button>
                {panDocUrl ? (
                  <span className="flex items-center gap-1.5 text-[12px] text-[#555]">
                    <FileText className="w-3.5 h-3.5 text-[#263291]" />
                    <span className="truncate max-w-[160px]">{panDocUrl.split("/").pop()}</span>
                    <a href={`${API_BASE}${panDocUrl}`} target="_blank" rel="noreferrer"
                      className="text-[#263291] hover:underline flex items-center gap-0.5">
                      <ExternalLink className="w-3 h-3" /> View
                    </a>
                  </span>
                ) : (
                  <span className="text-[12px] text-[#aaa]">No file chosen</span>
                )}
                <input
                  id="pan-doc-input"
                  type="file"
                  accept=".pdf,image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadFile(file, "pan_document");
                    if (url) setPanDocUrl(url);
                    e.target.value = "";
                  }}
                />
              </div>
            </div>
          </div>
        </Section>

        {/* Address & Description */}
        <Section title="Address & Description">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div>
              <label className={labelCls}>Head Office Address</label>
              <input type="text" value={form.headOfficeAddress} onChange={(e) => set("headOfficeAddress", e.target.value)}
                placeholder="Enter head office address" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Factory Address</label>
              <input type="text" value={form.factoryAddress} onChange={(e) => set("factoryAddress", e.target.value)}
                placeholder="Enter factory address" className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>
              Why work at this company?
              <span className="ml-2 text-[11px] text-[#999] normal-case font-normal">
                Give a one-line short description. Modifying this field will affect all jobs at this company.
              </span>
            </label>
            {/* Simple toolbar */}
            <div className="border border-[#e5e7eb] rounded-lg overflow-hidden mt-1">
              <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-[#f0f0f0] bg-[#fafafa]">
                {[
                  { icon: Bold, label: "Bold", action: () => wrapSelection("**") },
                  { icon: Italic, label: "Italic", action: () => wrapSelection("_") },
                  { icon: List, label: "List", action: () => insertPrefix("• ") },
                ].map(({ icon: Icon, label, action }) => (
                  <button key={label} type="button" onMouseDown={(e) => { e.preventDefault(); action(); }}
                    title={label}
                    className="p-1.5 rounded hover:bg-[#e9ecf5] transition-colors cursor-pointer text-[#555]">
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
              <textarea
                id="about-textarea"
                value={form.aboutCompany}
                onChange={(e) => set("aboutCompany", e.target.value)}
                placeholder="Describe your company culture, work environment, and benefits…"
                rows={5}
                className="w-full px-3 py-2.5 text-[14px] text-[#333] outline-none resize-vertical leading-relaxed placeholder:text-[#bbb] bg-white"
              />
            </div>
            <p className="text-[11px] text-[#aaa] mt-1">{form.aboutCompany.length} characters</p>
          </div>
        </Section>
      </div>

      {/* Bottom save */}
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 bg-[#eb212d] text-white text-[14px] font-semibold px-7 py-2.5 rounded-lg hover:bg-[#c91a25] transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

// ─── Toolbar helpers (operate on the textarea) ───────────────────────────────

function wrapSelection(marker: string) {
  const el = document.getElementById("about-textarea") as HTMLTextAreaElement | null;
  if (!el) return;
  const { selectionStart: s, selectionEnd: e, value } = el;
  const selected = value.slice(s, e);
  const newVal = value.slice(0, s) + marker + selected + marker + value.slice(e);
  const nativeInput = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
  nativeInput?.call(el, newVal);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.setSelectionRange(s + marker.length, e + marker.length);
  el.focus();
}

function insertPrefix(prefix: string) {
  const el = document.getElementById("about-textarea") as HTMLTextAreaElement | null;
  if (!el) return;
  const { selectionStart: s, value } = el;
  const lineStart = value.lastIndexOf("\n", s - 1) + 1;
  const newVal = value.slice(0, lineStart) + prefix + value.slice(lineStart);
  const nativeInput = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
  nativeInput?.call(el, newVal);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.setSelectionRange(s + prefix.length, s + prefix.length);
  el.focus();
}
