"use client";

import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ErrorTextProps {
  msg?: string;
  className?: string;
}

/** Consistent inline field-error display used across all forms. */
export function ErrorText({ msg, className }: ErrorTextProps) {
  if (!msg) return null;
  return (
    <p className={cn("flex items-center gap-1.5 text-[12px] text-[#eb212d] mt-1 leading-snug", className)}>
      <AlertCircle className="w-3 h-3 shrink-0 mt-[1px]" />
      {msg}
    </p>
  );
}

/** Returns Tailwind border classes for an input in error / normal state. */
export function inputBorderCls(hasError: boolean): string {
  return hasError
    ? "border-[#eb212d] focus:border-[#eb212d] bg-[#fff5f5]"
    : "border-[#ddd] focus:border-[#263291]";
}
