"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Briefcase,
  LayoutDashboard,
  List,
  Users,
  Building2,
  Tag,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
}

const NAV: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/employer/dashboard" },
  { label: "Post a Job", icon: Briefcase, href: "/employer/post-job" },
  { label: "All Jobs", icon: List, href: "/employer/all-jobs" },
  { label: "Applicants", icon: Users, href: "/employer/applicants" },
  { label: "Manage Users", icon: UserCog, href: "/employer/manage-user" },
  { label: "My Company", icon: Building2, href: "/employer/my-company" },
  { label: "Pricing Plans", icon: Tag, href: "/pricing" },
];

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    fetch(`${API_BASE}/api/employer/credits`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { credits: number } | null) => {
        if (d) setCredits(d.credits);
      })
      .catch(() => {});
  }, []);

  return (
    <aside
      className="w-[220px] shrink-0 flex flex-col h-full overflow-y-auto"
      style={{ background: "#1b2254" }}
    >
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/10">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-[22px]">🤖</span>
          <span className="text-white font-semibold text-[15px] leading-tight">
            talentwale.com
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 flex flex-col">
        <div className="flex-1">
          {NAV.filter((item) => item.label !== "Pricing Plans").map(({ label, icon: Icon, href }) => {
            const isActive =
              href !== "#" && (pathname === href || pathname.startsWith(href + "/"));
            return (
              <Link
                key={label}
                href={href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-5 py-[10px] text-[13px] transition-colors",
                  isActive
                    ? "bg-white/15 text-white font-medium"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="leading-tight">{label}</span>
              </Link>
            );
          })}
        </div>

        {/* Credits balance */}
        {credits !== null && (
          <div className="mx-3 my-2 px-3 py-2 rounded-lg bg-white/10">
            <p className="text-[10px] text-white/60 uppercase tracking-wide">Credits</p>
            <p className="text-[18px] font-bold text-white">{credits.toLocaleString("en-IN")}</p>
          </div>
        )}

        {/* Pricing Plans link at bottom */}
        {NAV.filter((item) => item.label === "Pricing Plans").map(({ label, icon: Icon, href }) => {
          const isActive =
            href !== "#" && (pathname === href || pathname.startsWith(href + "/"));
          return (
            <Link
              key={label}
              href={href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-5 py-[10px] text-[13px] transition-colors",
                isActive
                  ? "bg-white/15 text-white font-medium"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="leading-tight">{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
