"use client";

import { Search, Building2, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export function JobSeekerSearch() {
  return (
    <section
      className="py-12"
      style={{
        background:
          "linear-gradient(rgb(238,240,255), rgba(238,240,255,0) 50%)",
      }}
    >
      <div className="max-w-[1260px] mx-auto px-3">
        {/* Heading */}
        <h2
          className="mb-6 font-normal text-[#111111]"
          style={{
            fontFamily: "var(--font-bricolage, inherit)",
            fontSize: "36px",
            lineHeight: "43.2px",
          }}
        >
          Your dream job in{" "}
          <span className="text-[#eb212d]">Manufacturing Industry</span> is just
          a step away.
        </h2>

        {/* Search Form Card */}
        <div
          className={cn(
            "flex flex-col md:flex-row md:items-center md:justify-between",
            "bg-white rounded-[10px] md:h-[88px]",
            "px-5 md:px-10 py-4 md:py-0",
            "gap-4 md:gap-0"
          )}
          style={{
            boxShadow: "rgba(38,50,145,0.2) 0px 24px 50px 0px",
          }}
        >
          {/* Column 1: Skills / Company */}
          <div
            className={cn(
              "flex flex-row items-center gap-[10px] cursor-pointer",
              "md:w-1/2 md:pr-6",
              "pb-4 md:pb-0 border-b md:border-b-0 md:border-r border-[#dddddd]"
            )}
          >
            <Search
              size={20}
              className="shrink-0 text-[#999999]"
              aria-hidden="true"
            />
            <div>
              <p
                className="text-[#999999] uppercase"
                style={{ fontSize: "10px", letterSpacing: "0.5px" }}
              >
                SKILLS / COMPANY
              </p>
              <p className="text-[#333333] text-sm">
                Select companies / skills / designations
              </p>
            </div>
          </div>

          {/* Column 2: Industry */}
          <div
            className={cn(
              "flex flex-row items-center gap-[10px] cursor-pointer",
              "md:w-1/4 md:px-6",
              "pb-4 md:pb-0 border-b md:border-b-0 md:border-r border-[#dddddd]"
            )}
          >
            <Building2
              size={20}
              className="shrink-0 text-[#999999]"
              aria-hidden="true"
            />
            <div>
              <p
                className="text-[#999999] uppercase"
                style={{ fontSize: "10px", letterSpacing: "0.5px" }}
              >
                INDUSTRY
              </p>
              <p className="text-[#333333] text-sm">Select industries</p>
            </div>
          </div>

          {/* Column 3: Location */}
          <div
            className={cn(
              "flex flex-row items-center gap-[10px] cursor-pointer",
              "md:w-1/4 md:px-6"
            )}
          >
            <MapPin
              size={20}
              className="shrink-0 text-[#999999]"
              aria-hidden="true"
            />
            <div>
              <p
                className="text-[#999999] uppercase"
                style={{ fontSize: "10px", letterSpacing: "0.5px" }}
              >
                LOCATION
              </p>
              <p className="text-[#333333] text-sm">Select locations</p>
            </div>
          </div>

          {/* Search Button */}
          <div className="md:pl-6 md:shrink-0">
            <button
              type="button"
              className={cn(
                "w-full md:w-[130px] h-[38px]",
                "bg-[#263291] text-white",
                "rounded-[5px] px-5",
                "text-sm font-semibold",
                "hover:bg-[#1e2878] transition-colors cursor-pointer"
              )}
            >
              Search
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
