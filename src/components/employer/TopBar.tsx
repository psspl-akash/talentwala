"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, Search, LogOut, User, Key, X, Eye, EyeOff, Briefcase, Calendar, CheckCheck, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { v } from "@/lib/validators";
import { ErrorText, inputBorderCls } from "@/components/ui/ErrorText";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  reference_id: number | null;
  created_at: string;
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function fmtBell(n: number): string {
  if (n <= 0) return "";
  if (n >= 100) return "99+";
  return String(n);
}

interface TopBarProps {
  name: string;
  onMenuClick?: () => void;
}

export function TopBar({ name, onMenuClick }: TopBarProps) {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [pwdFieldErrors, setPwdFieldErrors] = useState<Record<string, string>>({});
  const [pwdFieldTouched, setPwdFieldTouched] = useState<Record<string, boolean>>({});

  // Poll unread count every 30 s
  useEffect(() => {
    async function fetchCount() {
      const token = localStorage.getItem("tw_token");
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE}/api/employer/notifications/unread-count`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const d = await res.json() as { unread_count: number };
          setUnreadCount(d.unread_count);
        }
      } catch { /* ignore */ }
    }
    fetchCount();
    const iv = setInterval(fetchCount, 30000);
    return () => clearInterval(iv);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  async function openNotifications() {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    const opening = !notifOpen;
    setNotifOpen(opening);
    if (opening) {
      setNotifLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/employer/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setNotifications(await res.json() as NotificationItem[]);
      } catch { /* ignore */ }
      finally { setNotifLoading(false); }
    }
  }

  async function markAllRead() {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    try {
      await fetch(`${API_BASE}/api/employer/notifications/read-all`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch { /* ignore */ }
  }

  async function markOneRead(id: number) {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
    setUnreadCount((c) => Math.max(0, c - 1));
    try {
      await fetch(`${API_BASE}/api/employer/notifications/${id}/read`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch { /* ignore */ }
  }

  function handleSearch() {
    if (searchQuery.trim()) {
      router.push(`/employer/applicants?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  }

  function handleLogout() {
    ["tw_token", "tw_user_type", "tw_user_name", "tw_user_permissions", "tw_is_sub_user"].forEach((k) =>
      localStorage.removeItem(k)
    );
    router.push("/login");
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(""); setSuccessMsg("");
    const oldPwdErr = v.required(oldPassword, "Current password");
    const newPwdErr = v.password(newPassword);
    const confirmPwdErr = v.confirmPassword(confirmPassword, newPassword);
    const newPwdFieldErrors = { oldPassword: oldPwdErr, newPassword: newPwdErr, confirmPassword: confirmPwdErr };
    setPwdFieldErrors(newPwdFieldErrors);
    setPwdFieldTouched({ oldPassword: true, newPassword: true, confirmPassword: true });
    if (oldPwdErr || newPwdErr || confirmPwdErr) return;
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("tw_token");
      const res = await fetch(`${API_BASE}/api/employer/change-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ old_password: oldPassword, new_password: newPassword, confirm_password: confirmPassword }),
      });
      const data = await res.json() as { detail?: string };
      if (!res.ok) throw new Error(data.detail ?? "Failed to change password.");
      setSuccessMsg("Password changed successfully.");
      setOldPassword(""); setNewPassword(""); setConfirmPassword("");
      setTimeout(() => { setIsPasswordModalOpen(false); setSuccessMsg(""); }, 2000);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to change password.");
    } finally { setIsSubmitting(false); }
  }

  const bellLabel = fmtBell(unreadCount);

  return (
    <>
      <header className="h-14 bg-white border-b border-[#e5e7eb] flex items-center px-4 md:px-6 gap-4 shrink-0 relative z-10">
        {/* Hamburger — mobile only */}
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden p-1.5 rounded-lg hover:bg-[#f3f4f6] transition-colors cursor-pointer shrink-0"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5 text-[#555]" />
          </button>
        )}
        {/* Greeting + Search */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-[13px] text-[#666] shrink-0">
            Hello, <span className="font-medium text-[#263291]">{name || "..."}</span>
          </span>
          <span className="text-[#ddd] shrink-0">|</span>
          <div className="relative max-w-[280px] w-full">
            <Search className="w-4 h-4 text-[#aaa] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
              placeholder="Search your applicants"
              className="w-full pl-9 pr-8 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-[#f9fafb] placeholder:text-[#aaa]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#263291] hover:text-[#1e2875] transition-colors"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Notification bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={openNotifications}
              className="relative p-1.5 rounded-lg hover:bg-[#f3f4f6] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-[#555]" />
              {bellLabel && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[#eb212d] text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none px-1">
                  {bellLabel}
                </span>
              )}
            </button>

            {/* Notification dropdown */}
            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-[360px] bg-white rounded-xl border border-[#e5e7eb] shadow-2xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#f0f0f0] bg-[#fafafa]">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-bold text-[#1a1a1a]">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-bold bg-[#eb212d] text-white px-1.5 py-0.5 rounded-full">
                        {fmtBell(unreadCount)} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="flex items-center gap-1 text-[12px] text-[#263291] hover:underline font-medium"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-[420px] overflow-y-auto">
                  {notifLoading ? (
                    <div className="flex justify-center items-center py-10">
                      <div className="w-5 h-5 border-2 border-[#263291] border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="py-10 text-center">
                      <Bell className="w-8 h-8 text-[#ddd] mx-auto mb-2" />
                      <p className="text-[13px] text-[#aaa]">No notifications yet</p>
                      <p className="text-[12px] text-[#ccc] mt-1">Applications and interviews will appear here</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => { if (!n.is_read) markOneRead(n.id); }}
                        className={cn(
                          "flex items-start gap-3 px-4 py-3 border-b border-[#f5f5f5] cursor-pointer hover:bg-[#fafafa] transition-colors last:border-0",
                          !n.is_read && "bg-[#f0f3ff]"
                        )}
                      >
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                          n.type === "new_application" ? "bg-blue-100" : "bg-green-100"
                        )}>
                          {n.type === "new_application"
                            ? <Briefcase className="w-4 h-4 text-blue-600" />
                            : <Calendar className="w-4 h-4 text-green-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={cn("text-[13px] leading-tight", !n.is_read ? "font-semibold text-[#1a1a1a]" : "font-medium text-[#444]")}>
                              {n.title}
                            </p>
                            {!n.is_read && <div className="w-2 h-2 rounded-full bg-[#263291] shrink-0 mt-1" />}
                          </div>
                          <p className="text-[12px] text-[#666] mt-0.5 leading-snug line-clamp-2">{n.message}</p>
                          <p className="text-[11px] text-[#aaa] mt-1">{relativeTime(n.created_at)}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="w-8 h-8 rounded-full bg-[#263291]/15 flex items-center justify-center">
            <User className="w-4 h-4 text-[#263291]" />
          </div>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((p) => !p)}
              className="flex items-center gap-1.5 text-[13px] font-medium text-[#333] hover:text-[#263291] transition-colors cursor-pointer"
            >
              {name || "Employer"}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50">
                <button
                  type="button"
                  onClick={() => { setDropdownOpen(false); setIsPasswordModalOpen(true); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-[13px] text-[#555] hover:bg-[#f3f4f6] transition-colors cursor-pointer"
                >
                  <Key className="w-4 h-4" /> Account
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-[13px] text-[#555] hover:bg-[#f3f4f6] hover:text-[#eb212d] transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
          <div className="bg-white rounded-xl w-full max-w-[400px] p-6 shadow-xl relative">
            <button
              type="button"
              onClick={() => { setIsPasswordModalOpen(false); setErrorMsg(""); setSuccessMsg(""); setPwdFieldErrors({}); setPwdFieldTouched({}); }}
              className="absolute top-4 right-4 text-[#888] hover:text-[#333] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-[18px] font-semibold text-[#333] mb-5">Change Password</h2>
            {errorMsg && <div className="mb-4 p-3 bg-red-50 text-red-600 text-[13px] rounded-lg border border-red-100">{errorMsg}</div>}
            {successMsg && <div className="mb-4 p-3 bg-green-50 text-green-600 text-[13px] rounded-lg border border-green-100">{successMsg}</div>}
            <form onSubmit={handlePasswordChange} className="flex flex-col gap-4">
              {/* Old Password */}
              <div>
                <label className="block text-[13px] font-medium text-[#555] mb-1.5">Old Password</label>
                <div className="relative">
                  <input
                    type={showOld ? "text" : "password"}
                    value={oldPassword}
                    onChange={(e) => { setOldPassword(e.target.value); if (pwdFieldErrors.oldPassword) setPwdFieldErrors((p) => ({ ...p, oldPassword: "" })); }}
                    onBlur={() => { setPwdFieldTouched((p) => ({ ...p, oldPassword: true })); setPwdFieldErrors((p) => ({ ...p, oldPassword: v.required(oldPassword, "Current password") })); }}
                    required
                    className={cn("w-full px-3 py-2 text-[13px] border rounded-lg outline-none bg-white pr-10", inputBorderCls(!!(pwdFieldTouched.oldPassword && pwdFieldErrors.oldPassword)))}
                  />
                  <button type="button" onClick={() => setShowOld(!showOld)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888] hover:text-[#555] cursor-pointer">
                    {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {pwdFieldTouched.oldPassword && <ErrorText msg={pwdFieldErrors.oldPassword} />}
              </div>
              {/* New Password */}
              <div>
                <label className="block text-[13px] font-medium text-[#555] mb-1.5">New Password</label>
                <div className="relative">
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); if (pwdFieldErrors.newPassword) setPwdFieldErrors((p) => ({ ...p, newPassword: "" })); }}
                    onBlur={() => { setPwdFieldTouched((p) => ({ ...p, newPassword: true })); setPwdFieldErrors((p) => ({ ...p, newPassword: v.password(newPassword) })); }}
                    required
                    className={cn("w-full px-3 py-2 text-[13px] border rounded-lg outline-none bg-white pr-10", inputBorderCls(!!(pwdFieldTouched.newPassword && pwdFieldErrors.newPassword)))}
                  />
                  <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888] hover:text-[#555] cursor-pointer">
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {pwdFieldTouched.newPassword && <ErrorText msg={pwdFieldErrors.newPassword} />}
              </div>
              {/* Confirm New Password */}
              <div>
                <label className="block text-[13px] font-medium text-[#555] mb-1.5">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); if (pwdFieldErrors.confirmPassword) setPwdFieldErrors((p) => ({ ...p, confirmPassword: "" })); }}
                    onBlur={() => { setPwdFieldTouched((p) => ({ ...p, confirmPassword: true })); setPwdFieldErrors((p) => ({ ...p, confirmPassword: v.confirmPassword(confirmPassword, newPassword) })); }}
                    required
                    className={cn("w-full px-3 py-2 text-[13px] border rounded-lg outline-none bg-white pr-10", inputBorderCls(!!(pwdFieldTouched.confirmPassword && pwdFieldErrors.confirmPassword)))}
                  />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888] hover:text-[#555] cursor-pointer">
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {pwdFieldTouched.confirmPassword && <ErrorText msg={pwdFieldErrors.confirmPassword} />}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 w-full bg-[#263291] text-white py-2.5 rounded-lg text-[13px] font-medium hover:bg-[#263291]/90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
