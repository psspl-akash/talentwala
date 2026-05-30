"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Search, ChevronDown, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { Footer } from "@/components/Footer";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function AccountSettingsPage() {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [userName, setUserName] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    const userType = localStorage.getItem("tw_user_type");
    if (!token || userType !== "candidate") { router.replace("/login"); return; }
    setUserName(localStorage.getItem("tw_user_name") || "");
  }, [router]);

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

  async function handleDeleteAccount() {
    setDeleting(true);
    setError("");
    const token = localStorage.getItem("tw_token");
    try {
      const res = await fetch(`${API_BASE}/api/candidate/account`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok || res.status === 204) {
        ["tw_token", "tw_user_type", "tw_user_name", "tw_user_permissions", "tw_is_sub_user"].forEach((k) =>
          localStorage.removeItem(k)
        );
        router.push("/");
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Failed to delete account. Please try again.");
      }
    } catch {
      setError("Cannot reach the server. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) router.push(`/jobs-listing?q=${encodeURIComponent(search.trim())}`);
  }

  const initials = userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fa]">

      {/* ── Header ── */}
      <header className="sticky top-0 z-20 h-[76px] bg-white shadow-sm shrink-0 flex items-center justify-between px-6 lg:px-10">
        <div className="flex items-center gap-12">
          <Link href="/" className="shrink-0">
            <Image src="/images/talentwale-logo.svg" alt="Talentwale" width={170} height={22} priority />
          </Link>
          <form onSubmit={handleSearch} className="hidden md:block w-[400px]">
            <div className="flex items-center gap-2 bg-white border border-[#e0e0e0] rounded-full px-5 py-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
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
            <Link href="/candidate/dashboard" className="text-[14px] font-medium text-[#555] hover:text-[#263291] transition-colors pb-1 border-b-[3px] border-transparent hover:border-[#263291]">
              Dashboard
            </Link>
            <Link href="#" className="text-[14px] font-medium text-[#555] hover:text-[#263291] transition-colors pb-1">
              Messages
            </Link>
            <Link href="/candidate/profile" className="text-[14px] font-medium text-[#555] hover:text-[#263291] transition-colors pb-1 border-b-[3px] border-transparent hover:border-[#263291]">
              Profile
            </Link>
          </div>

          <div className="w-[1px] h-[30px] bg-[#eaeaea] hidden lg:block" />

          <button type="button" className="relative p-2 text-[#555] hover:text-[#263291] transition-colors rounded-full hover:bg-gray-100" hidden>
            <Bell className="w-[22px] h-[22px]" />
            <span className="absolute top-1.5 right-1.5 w-[9px] h-[9px] bg-[#eb212d] rounded-full border-2 border-white" />
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="flex items-center gap-2 cursor-pointer bg-transparent hover:bg-gray-50 px-2 py-1.5 rounded-full transition-colors"
            >
              <div className="w-[36px] h-[36px] rounded-full bg-[#263291] flex items-center justify-center text-white text-[13px] font-bold shrink-0">
                {initials}
              </div>
              <span className="hidden sm:block text-[13px] font-bold text-[#222] max-w-[100px] truncate">{userName}</span>
              <ChevronDown className={cn("w-[18px] h-[18px] text-[#555] transition-transform shrink-0", dropdownOpen && "rotate-180")} />
            </button>

            {dropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-[200px] bg-white rounded-[10px] shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-[#eeeeee] z-50 overflow-hidden">
                <Link
                  href="/candidate/account-settings"
                  className="flex items-center px-4 py-3 text-[14px] font-semibold bg-[#263291] text-white"
                  onClick={() => setDropdownOpen(false)}
                >
                  Account Settings
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full text-left px-4 py-3 text-[14px] font-medium text-[#444] hover:bg-[#fff5f5] hover:text-[#eb212d] transition-colors"
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 px-6 lg:px-10 py-10">
        <div className="max-w-[760px] mx-auto">
          <div className="bg-white rounded-[12px] border border-[#eeeeee] shadow-sm p-8">
            <h1 className="text-[24px] font-bold text-[#263291] mb-3">Delete Account</h1>
            <p className="text-[14px] text-[#555] leading-relaxed mb-6">
              Deleting your account will stop all emails and SMS alerts from talentwale.com, prevent you from logging back
              in, and prevent anyone from seeing your resume and contact information, except for employers of job(s) you
              previously applied. If you create a new account or apply to a new job after deletion, your email preferences
              will be reset to receive all emails from talentwale.com
            </p>

            {error && (
              <p className="text-[13px] text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-4 py-2.5 mb-4">
                {error}
              </p>
            )}

            {!showConfirm ? (
              <button
                type="button"
                onClick={() => setShowConfirm(true)}
                className="px-6 py-2.5 bg-[#eb212d] text-white text-[14px] font-semibold rounded-[6px] hover:bg-[#c91a25] transition-colors"
              >
                Delete Account
              </button>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-[10px] p-5">
                <p className="text-[14px] font-semibold text-red-700 mb-1">
                  Are you absolutely sure?
                </p>
                <p className="text-[13px] text-red-600 mb-4">
                  This action is permanent and cannot be undone. All your profile data, preferences, and uploaded files
                  will be permanently deleted.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="px-5 py-2 bg-[#eb212d] text-white text-[13px] font-bold rounded-[6px] hover:bg-[#c91a25] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {deleting ? "Deleting…" : "Yes, Delete My Account"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowConfirm(false); setError(""); }}
                    className="px-5 py-2 bg-white text-[#555] text-[13px] font-semibold rounded-[6px] border border-[#ddd] hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
