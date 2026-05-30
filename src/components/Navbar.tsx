"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  ChevronDown, Menu, X, Bell, LogOut, Settings, User,
  Briefcase, BookOpen, CreditCard, Search, LogIn, Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

// ── Rich dropdown data ─────────────────────────────────────────────────────────

const EMPLOYER_ITEMS = [
  { label: "Post a Job",    href: "/employer-signup",          icon: Briefcase,  description: "Find the right candidate fast" },
  { label: "How It Works",  href: "/employer-how-its-work",    icon: BookOpen,   description: "Learn how our hiring platform works" },
  { label: "Pricing Plans", href: "/pricing",                  icon: CreditCard, description: "View our flexible plans & pricing" },
];

const CANDIDATE_ITEMS = [
  { label: "Browse Jobs",      href: "/jobs-listing",              icon: Search,   description: "Explore 500+ manufacturing jobs" },
  { label: "How It Works",     href: "/candidate-how-its-work",    icon: BookOpen, description: "Learn how to get hired faster" },
  { label: "Login / Register", href: "/login",                     icon: LogIn,    description: "Access or create your account" },
];

// ── Rich dropdown component ────────────────────────────────────────────────────

function RichDropdown({
  items,
  cta,
}: {
  items: { label: string; href: string; icon: React.ElementType; description: string }[];
  cta: { label: string; href: string; red?: boolean };
}) {
  return (
    <div className="absolute top-full left-0 mt-2 w-[288px] bg-white rounded-[14px] shadow-[0_20px_60px_rgba(0,0,0,0.13)] border border-[#eeeeee] z-50 overflow-hidden">
      <div className="py-2">
        {items.map(({ label, href, icon: Icon, description }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 px-4 py-3 hover:bg-[#f5f7ff] transition-colors group"
          >
            <div className="w-9 h-9 rounded-[9px] bg-[#f0f3ff] flex items-center justify-center shrink-0 group-hover:bg-[#263291] transition-colors">
              <Icon className="w-4 h-4 text-[#263291] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-[#222] leading-tight">{label}</p>
              <p className="text-[12px] text-[#999] mt-0.5 leading-snug">{description}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-[#f0f0f0] bg-[#fafafa]">
        <Link
          href={cta.href}
          className={cn(
            "block w-full text-center text-[13px] font-bold py-2 rounded-[7px] transition-colors",
            cta.red
              ? "bg-[#eb212d] text-white hover:bg-[#c91a25]"
              : "bg-[#263291] text-white hover:bg-[#1e2875]"
          )}
        >
          {cta.label} →
        </Link>
      </div>
    </div>
  );
}

// ── Navbar ─────────────────────────────────────────────────────────────────────

export function Navbar() {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const employerRef = useRef<HTMLDivElement>(null);
  const candidateRef = useRef<HTMLDivElement>(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [employerOpen, setEmployerOpen] = useState(false);
  const [candidateOpen, setCandidateOpen] = useState(false);
  const [mobileEmployerOpen, setMobileEmployerOpen] = useState(false);
  const [mobileCandidateOpen, setMobileCandidateOpen] = useState(false);

  const [isAuthed, setIsAuthed] = useState(false);
  const [userType, setUserType] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [dashboardPath, setDashboardPath] = useState("/employer/dashboard");
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    const type = localStorage.getItem("tw_user_type");
    const name = localStorage.getItem("tw_user_name") || "";
    if (token && type) {
      setIsAuthed(true);
      setUserType(type);
      setUserName(name);
      setDashboardPath(type === "employer" ? "/employer/dashboard" : "/candidate/dashboard");
    }
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setUserDropdownOpen(false);
      if (employerRef.current && !employerRef.current.contains(e.target as Node)) setEmployerOpen(false);
      if (candidateRef.current && !candidateRef.current.contains(e.target as Node)) setCandidateOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function logout() {
    ["tw_token", "tw_user_type", "tw_user_name", "tw_user_permissions", "tw_is_sub_user"].forEach((k) =>
      localStorage.removeItem(k)
    );
    setIsAuthed(false);
    setUserType(null);
    setUserName("");
    router.push("/");
  }

  const isEmployer = userType === "employer";
  const isCandidate = userType === "candidate";
  const initials = userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";

  return (
    <header
      className="sticky top-0 z-[1000] w-full bg-white"
      style={{ boxShadow: "rgba(0,0,0,0.08) 0px 2px 12px 0px" }}
    >
      <div className="mx-auto max-w-[1260px] px-4">
        <nav className="flex h-[72px] flex-row items-center">
          {/* Logo */}
          <Link href="/" className="shrink-0 mr-8">
            <Image src="/images/talentwale-logo.svg" alt="Talentwale" width={200} height={25} priority />
          </Link>

          {/* ── Desktop nav ── */}
          <div className="ms-auto hidden items-center gap-1 lg:flex">

            {isAuthed ? (
              <>
                {/* Contextual links for logged-in users */}
                <Link href={dashboardPath} className="px-3 py-2 text-[14px] font-medium text-[#444] rounded-[6px] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors">
                  Dashboard
                </Link>

                {isCandidate && (
                  <>
                    <Link href="/jobs-listing" className="px-3 py-2 text-[14px] font-medium text-[#444] rounded-[6px] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors">
                      Browse Jobs
                    </Link>
                    <Link href="/candidate/profile" className="px-3 py-2 text-[14px] font-medium text-[#444] rounded-[6px] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors">
                      My Profile
                    </Link>
                  </>
                )}

                {isEmployer && (
                  <>
                    <Link href="/employer/post-job" className="px-3 py-2 text-[14px] font-medium text-[#444] rounded-[6px] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors">
                      Post a Job
                    </Link>
                    <Link href="/employer/all-jobs" className="px-3 py-2 text-[14px] font-medium text-[#444] rounded-[6px] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors">
                      My Jobs
                    </Link>
                  </>
                )}

                <div className="w-px h-5 bg-[#e8e8e8] mx-2" />

                {/* Bell */}
                <button type="button" className="relative p-2 text-[#666] hover:text-[#263291] transition-colors rounded-full hover:bg-[#f0f3ff]">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#eb212d] rounded-full border-2 border-white" />
                </button>

                {/* User dropdown */}
                <div className="relative ml-1" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen((o) => !o)}
                    className="flex items-center gap-2 cursor-pointer bg-[#f5f7ff] hover:bg-[#ebebff] px-3 py-1.5 rounded-full transition-colors border border-[#e0e4ff]"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#263291] flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                      {initials}
                    </div>
                    <span className="text-[13px] font-semibold text-[#263291] max-w-[90px] truncate">
                      {userName || "User"}
                    </span>
                    <ChevronDown className={cn("h-3.5 w-3.5 text-[#263291] transition-transform shrink-0", userDropdownOpen && "rotate-180")} />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-[210px] bg-white rounded-[12px] shadow-[0_10px_40px_rgba(0,0,0,0.12)] border border-[#eeeeee] z-50 overflow-hidden">
                      {/* Header */}
                      <div className="px-4 py-3 bg-[#f5f7ff] border-b border-[#eeeeee]">
                        <p className="text-[13px] font-bold text-[#263291] truncate">{userName}</p>
                        <p className="text-[11px] text-[#888] capitalize">{userType}</p>
                      </div>
                      {/* Items */}
                      <div className="py-1">
                        <Link
                          href={isCandidate ? "/candidate/account-settings" : "/employer/my-company"}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-[#444] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors"
                          onClick={() => setUserDropdownOpen(false)}
                        >
                          <Settings className="w-4 h-4 shrink-0" />
                          Account Settings
                        </Link>
                        {isCandidate && (
                          <Link
                            href="/candidate/profile"
                            className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-[#444] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors"
                            onClick={() => setUserDropdownOpen(false)}
                          >
                            <User className="w-4 h-4 shrink-0" />
                            My Profile
                          </Link>
                        )}
                        {isEmployer && (
                          <Link
                            href="/employer/dashboard"
                            className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-[#444] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors"
                            onClick={() => setUserDropdownOpen(false)}
                          >
                            <Building2 className="w-4 h-4 shrink-0" />
                            Employer Dashboard
                          </Link>
                        )}
                        <div className="mx-3 my-1 border-t border-[#f0f0f0]" />
                        <button
                          type="button"
                          onClick={() => { setUserDropdownOpen(false); logout(); }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-[#555] hover:bg-red-50 hover:text-[#eb212d] transition-colors"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          Log Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* ── For Employers dropdown ── */}
                <div ref={employerRef} className="relative">
                  <button
                    type="button"
                    onClick={() => { setEmployerOpen((o) => !o); setCandidateOpen(false); }}
                    className={cn(
                      "flex items-center gap-1 px-3 py-2 text-[14px] font-medium rounded-[6px] transition-colors",
                      employerOpen ? "text-[#263291] bg-[#f0f3ff]" : "text-[#444] hover:bg-[#f5f7ff] hover:text-[#263291]"
                    )}
                  >
                    For Employers
                    <ChevronDown className={cn("h-4 w-4 transition-transform", employerOpen && "rotate-180")} />
                  </button>
                  {employerOpen && (
                    <RichDropdown
                      items={EMPLOYER_ITEMS}
                      cta={{ label: "Get Started Free", href: "/employer-signup" }}
                    />
                  )}
                </div>

                {/* ── For Candidates dropdown ── */}
                <div ref={candidateRef} className="relative">
                  <button
                    type="button"
                    onClick={() => { setCandidateOpen((o) => !o); setEmployerOpen(false); }}
                    className={cn(
                      "flex items-center gap-1 px-3 py-2 text-[14px] font-medium rounded-[6px] transition-colors",
                      candidateOpen ? "text-[#263291] bg-[#f0f3ff]" : "text-[#444] hover:bg-[#f5f7ff] hover:text-[#263291]"
                    )}
                  >
                    For Candidates
                    <ChevronDown className={cn("h-4 w-4 transition-transform", candidateOpen && "rotate-180")} />
                  </button>
                  {candidateOpen && (
                    <RichDropdown
                      items={CANDIDATE_ITEMS}
                      cta={{ label: "Create Free Account", href: "/login", red: true }}
                    />
                  )}
                </div>

                <Link href="/about-us" className="px-3 py-2 text-[14px] font-medium text-[#444] rounded-[6px] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors">
                  About Us
                </Link>
                <Link href="/contact-us" className="px-3 py-2 text-[14px] font-medium text-[#444] rounded-[6px] hover:bg-[#f5f7ff] hover:text-[#263291] transition-colors">
                  Contact Us
                </Link>

                <div className="w-px h-5 bg-[#e8e8e8] mx-1" />

                <Link
                  href="/employer-signup"
                  className="rounded-[7px] border border-[#263291] bg-transparent px-4 py-[7px] text-[13px] font-semibold text-[#263291] hover:bg-[#263291] hover:text-white transition-colors"
                >
                  Post a Job
                </Link>
                <Link
                  href="/login"
                  className="rounded-[7px] bg-[#eb212d] px-4 py-[7px] text-[13px] font-semibold text-white hover:bg-[#c91a25] transition-colors"
                >
                  Login
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="ms-auto flex cursor-pointer items-center justify-center rounded-[6px] p-2 text-[#444] lg:hidden hover:bg-[#f5f5f5] transition-colors"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </nav>

        {/* ── Mobile menu ── */}
        <div className={cn("overflow-hidden transition-all duration-300 lg:hidden", mobileOpen ? "max-h-[700px] pb-4" : "max-h-0")}>
          <div className="flex flex-col border-t border-[#eeeeee] pt-3">

            {isAuthed ? (
              <>
                {/* Profile header */}
                <div className="flex items-center gap-3 px-4 py-3 mb-2 bg-[#f5f7ff] mx-2 rounded-[10px]">
                  <div className="w-9 h-9 rounded-full bg-[#263291] flex items-center justify-center text-white text-[12px] font-bold shrink-0">
                    {initials}
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-[#263291]">{userName || "User"}</p>
                    <p className="text-[11px] text-[#888] capitalize">{userType}</p>
                  </div>
                </div>

                {[
                  { label: "Dashboard",        href: dashboardPath },
                  ...(isCandidate ? [
                    { label: "Browse Jobs",     href: "/jobs-listing" },
                    { label: "My Profile",      href: "/candidate/profile" },
                    { label: "Account Settings", href: "/candidate/account-settings" },
                  ] : []),
                  ...(isEmployer ? [
                    { label: "Post a Job",      href: "/employer/post-job" },
                    { label: "My Jobs",         href: "/employer/all-jobs" },
                    { label: "Account Settings", href: "/employer/my-company" },
                  ] : []),
                ].map(({ label, href }) => (
                  <Link
                    key={href}
                    href={href}
                    className="px-4 py-2.5 text-[14px] font-medium text-[#444] hover:text-[#263291] hover:bg-[#f5f7ff] transition-colors rounded-[6px] mx-2"
                    onClick={() => setMobileOpen(false)}
                  >
                    {label}
                  </Link>
                ))}

                <div className="mt-3 mx-2">
                  <button
                    type="button"
                    onClick={() => { setMobileOpen(false); logout(); }}
                    className="w-full flex items-center justify-center gap-2 rounded-[7px] bg-[#eb212d] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#c91a25] transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* For Employers accordion */}
                <button
                  type="button"
                  className="flex items-center justify-between px-4 py-2.5 text-[14px] font-medium text-[#444] hover:text-[#263291] transition-colors"
                  onClick={() => setMobileEmployerOpen((p) => !p)}
                >
                  For Employers
                  <ChevronDown className={cn("h-4 w-4 transition-transform", mobileEmployerOpen && "rotate-180")} />
                </button>
                {mobileEmployerOpen && (
                  <div className="mx-4 mb-2 rounded-[10px] bg-[#f5f7ff] overflow-hidden border border-[#e8ecff]">
                    {EMPLOYER_ITEMS.map(({ label, href, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        className="flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-[#444] hover:text-[#263291] hover:bg-[#edf0ff] transition-colors"
                        onClick={() => setMobileOpen(false)}
                      >
                        <Icon className="w-4 h-4 text-[#263291] shrink-0" />
                        {label}
                      </Link>
                    ))}
                  </div>
                )}

                {/* For Candidates accordion */}
                <button
                  type="button"
                  className="flex items-center justify-between px-4 py-2.5 text-[14px] font-medium text-[#444] hover:text-[#263291] transition-colors"
                  onClick={() => setMobileCandidateOpen((p) => !p)}
                >
                  For Candidates
                  <ChevronDown className={cn("h-4 w-4 transition-transform", mobileCandidateOpen && "rotate-180")} />
                </button>
                {mobileCandidateOpen && (
                  <div className="mx-4 mb-2 rounded-[10px] bg-[#f5f7ff] overflow-hidden border border-[#e8ecff]">
                    {CANDIDATE_ITEMS.map(({ label, href, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        className="flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-[#444] hover:text-[#263291] hover:bg-[#edf0ff] transition-colors"
                        onClick={() => setMobileOpen(false)}
                      >
                        <Icon className="w-4 h-4 text-[#263291] shrink-0" />
                        {label}
                      </Link>
                    ))}
                  </div>
                )}

                <Link href="/about-us" className="px-4 py-2.5 text-[14px] font-medium text-[#444] hover:text-[#263291] transition-colors" onClick={() => setMobileOpen(false)}>About Us</Link>
                <Link href="/contact-us" className="px-4 py-2.5 text-[14px] font-medium text-[#444] hover:text-[#263291] transition-colors" onClick={() => setMobileOpen(false)}>Contact Us</Link>

                <div className="mt-3 mx-2 flex flex-col gap-2">
                  <Link
                    href="/employer-signup"
                    className="block text-center rounded-[7px] border border-[#263291] px-4 py-2.5 text-[14px] font-semibold text-[#263291] hover:bg-[#263291] hover:text-white transition-colors"
                    onClick={() => setMobileOpen(false)}
                  >
                    Post a Job
                  </Link>
                  <Link
                    href="/login"
                    className="block text-center rounded-[7px] bg-[#eb212d] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#c91a25] transition-colors"
                    onClick={() => setMobileOpen(false)}
                  >
                    Login / Register
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
