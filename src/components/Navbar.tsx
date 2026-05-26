"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-[1000] w-full bg-white"
      style={{ boxShadow: "rgba(0,0,0,0.1) 0px 4px 10px 0px" }}
    >
      <div className="mx-auto max-w-[1260px] px-3">
        <nav className="flex h-[76px] flex-row items-center py-[15px]">
          {/* Logo */}
          <span className="navbar-brand shrink-0">
            <Link href="/">
              <Image
                src="/images/talentwale-logo.svg"
                alt="Talentwale"
                width={218}
                height={27}
                priority
              />
            </Link>
          </span>

          {/* Desktop nav */}
          <div className="ms-auto hidden items-center gap-4 lg:flex">
            <Link
              href="#"
              className="flex items-center gap-1 px-3 py-2 text-[14px] text-[#333333] no-underline transition-colors hover:text-[#263291]"
            >
              For Employers
              <ChevronDown className="h-4 w-4" />
            </Link>
            <Link
              href="#"
              className="flex items-center gap-1 px-3 py-2 text-[14px] text-[#333333] no-underline transition-colors hover:text-[#263291]"
            >
              For Candidates
              <ChevronDown className="h-4 w-4" />
            </Link>
            <button
              type="button"
              className="cursor-pointer rounded-[5px] border border-[#263291] bg-transparent px-5 py-[6px] text-[14px] font-semibold text-[#263291] transition-colors hover:bg-[#263291] hover:text-white"
            >
              Post a Job
            </button>
            <button
              type="button"
              className="cursor-pointer rounded-[5px] border border-[#111111] bg-[#111111] px-5 py-[6px] text-[14px] font-semibold text-white"
            >
              Login
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="ms-auto flex cursor-pointer items-center justify-center rounded p-2 text-[#333333] lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </nav>

        {/* Mobile dropdown */}
        <div
          className={cn(
            "overflow-hidden transition-all duration-300 lg:hidden",
            mobileOpen ? "max-h-[400px] pb-4" : "max-h-0"
          )}
        >
          <div className="flex flex-col gap-1 border-t border-[#dddddd] pt-3">
            <Link
              href="#"
              className="flex items-center justify-between px-3 py-2 text-[14px] text-[#333333] hover:text-[#263291]"
              onClick={() => setMobileOpen(false)}
            >
              For Employers
              <ChevronDown className="h-4 w-4" />
            </Link>
            <Link
              href="#"
              className="flex items-center justify-between px-3 py-2 text-[14px] text-[#333333] hover:text-[#263291]"
              onClick={() => setMobileOpen(false)}
            >
              For Candidates
              <ChevronDown className="h-4 w-4" />
            </Link>
            <div className="mt-2 flex flex-col gap-2 px-3">
              <button
                type="button"
                className="w-full cursor-pointer rounded-[5px] border border-[#263291] bg-transparent px-5 py-[6px] text-[14px] font-semibold text-[#263291] transition-colors hover:bg-[#263291] hover:text-white"
              >
                Post a Job
              </button>
              <button
                type="button"
                className="w-full cursor-pointer rounded-[5px] border border-[#111111] bg-[#111111] px-5 py-[6px] text-[14px] font-semibold text-white"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
