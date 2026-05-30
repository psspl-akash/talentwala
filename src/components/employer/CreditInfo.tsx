"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Coins, AlertTriangle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface CreditInfoProps {
  cost: number;
  action: string; // e.g. "post this job", "save changes", "delete this job"
  className?: string;
}

export function CreditInfo({ cost, action, className }: CreditInfoProps) {
  const [credits, setCredits] = useState<number | null>(null);
  const [plan, setPlan] = useState<string>("Free");

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    fetch(`${API_BASE}/api/employer/credits`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { credits: number; plan_name: string } | null) => {
        if (d) { setCredits(d.credits); setPlan(d.plan_name); }
      })
      .catch(() => {});
  }, []);

  if (plan === "Free") return null; // free plan users see the 403 error from API
  if (credits === null) return null; // still loading

  const sufficient = credits >= cost;

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-[8px] border px-4 py-3 text-[13px]",
        sufficient
          ? "border-[#c5cae9] bg-[#f0f3ff] text-[#263291]"
          : "border-orange-300 bg-orange-50 text-orange-800",
        className
      )}
    >
      <div className="shrink-0 mt-0.5">
        {sufficient
          ? <Coins className="w-4 h-4 text-[#263291]" />
          : <AlertTriangle className="w-4 h-4 text-orange-600" />
        }
      </div>
      <div className="flex-1">
        {sufficient ? (
          <p>
            <span className="font-semibold">{cost} credits</span> will be deducted to {action}.
            {" "}Your current balance: <span className="font-semibold">{credits.toLocaleString("en-IN")} credits</span>.
          </p>
        ) : (
          <p>
            <span className="font-semibold">Insufficient credits.</span>{" "}
            You need <span className="font-semibold">{cost} credits</span> to {action},
            but you only have <span className="font-semibold">{credits.toLocaleString("en-IN")}</span>.{" "}
            <Link href="/pricing" className="underline font-semibold hover:text-orange-900 transition-colors">
              Buy Credits →
            </Link>
          </p>
        )}
      </div>
      {sufficient && (
        <CheckCircle className="w-4 h-4 text-[#263291] shrink-0 mt-0.5" />
      )}
    </div>
  );
}
