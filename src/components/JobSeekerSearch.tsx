"use client";

import { useState, useEffect, useRef, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Building2, MapPin, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const STATIC_INDUSTRIES = ["Engineering", "Metal", "Textile", "Plastic", "Food Processing", "Chemicals", "Pharmaceutical", "Automobile", "Electricals", "Packaging"];
const STATIC_LOCATIONS = ["Ahmedabad, Gujarat", "Surat, Gujarat", "Rajkot, Gujarat", "Vadodara, Gujarat", "Mumbai, Maharashtra", "Pune, Maharashtra", "Delhi, NCR"];

interface ApiItem { name: string; count?: number; }

export function JobSeekerSearch() {
  const router = useRouter();

  const [keyword, setKeyword] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [location, setLocation] = useState("");

  const [industries, setIndustries] = useState<ApiItem[]>(STATIC_INDUSTRIES.map((n) => ({ name: n })));
  const [locations, setLocations] = useState<ApiItem[]>(STATIC_LOCATIONS.map((n) => ({ name: n })));

  const [industryOpen, setIndustryOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [industrySearch, setIndustrySearch] = useState("");

  const industryRef = useRef<HTMLDivElement>(null);
  const locRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const [indRes, locRes] = await Promise.all([
          fetch(`${API_BASE}/api/jobs/industries`),
          fetch(`${API_BASE}/api/jobs/locations`),
        ]);
        if (indRes.ok) {
          const data: ApiItem[] = await indRes.json();
          if (data.length) setIndustries(data);
        }
        if (locRes.ok) {
          const data: ApiItem[] = await locRes.json();
          if (data.length) setLocations(data);
        }
      } catch { /* offline */ }
    }
    load();
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (industryRef.current && !industryRef.current.contains(e.target as Node)) {
        setIndustryOpen(false);
        setIndustrySearch("");
      }
      if (locRef.current && !locRef.current.contains(e.target as Node)) {
        setLocOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function handleSearch() {
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (selectedIndustry) params.set("i", selectedIndustry);
    if (location.trim()) params.set("location", location.trim());
    router.push(`/jobs-listing?${params.toString()}`);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleSearch();
  }

  const filteredIndustries = industries.filter((ind) =>
    !industrySearch || ind.name.toLowerCase().includes(industrySearch.toLowerCase())
  );

  const filteredLocations = locations.filter((loc) =>
    !location || loc.name.toLowerCase().includes(location.toLowerCase())
  );

  return (
    <section
      className="py-12"
      style={{ background: "linear-gradient(rgb(238,240,255), rgba(238,240,255,0) 50%)" }}
    >
      <div className="max-w-[1260px] mx-auto px-3">
        <h2
          className="mb-6 font-normal text-[#111111]"
          style={{ fontFamily: "var(--font-bricolage, inherit)", fontSize: "36px", lineHeight: "43.2px" }}
        >
          Your dream job in{" "}
          <span className="text-[#eb212d]">Manufacturing Industry</span> is just a step away.
        </h2>

        {/* Search card */}
        <div
          className={cn(
            "flex flex-col md:flex-row md:items-center md:justify-between",
            "bg-white rounded-[10px] md:h-[88px]",
            "px-5 md:px-10 py-4 md:py-0",
            "gap-4 md:gap-0"
          )}
          style={{ boxShadow: "rgba(38,50,145,0.2) 0px 24px 50px 0px" }}
        >
          {/* Column 1: Keyword */}
          <div className={cn(
            "flex flex-row items-center gap-[10px]",
            "md:w-1/2 md:pr-6",
            "pb-4 md:pb-0 border-b md:border-b-0 md:border-r border-[#dddddd]"
          )}>
            <Search size={20} className="shrink-0 text-[#999999]" />
            <div className="flex-1 min-w-0">
              <p className="text-[#999999] uppercase" style={{ fontSize: "10px", letterSpacing: "0.5px" }}>
                SKILLS / COMPANY
              </p>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Skills, company, or designation"
                className="w-full text-[14px] text-[#333333] outline-none bg-transparent placeholder:text-[#bbbbbb]"
              />
            </div>
            {keyword && (
              <button type="button" onClick={() => setKeyword("")} className="shrink-0 text-[#aaa] hover:text-[#555]">
                <X size={14} />
              </button>
            )}
          </div>

          {/* Column 2: Industry dropdown */}
          <div
            ref={industryRef}
            className={cn(
              "flex flex-row items-center gap-[10px] cursor-pointer relative",
              "md:w-1/4 md:px-6",
              "pb-4 md:pb-0 border-b md:border-b-0 md:border-r border-[#dddddd]"
            )}
            onClick={() => setIndustryOpen((o) => !o)}
          >
            <Building2 size={20} className="shrink-0 text-[#999999]" />
            <div className="flex-1 min-w-0">
              <p className="text-[#999999] uppercase" style={{ fontSize: "10px", letterSpacing: "0.5px" }}>
                INDUSTRY
              </p>
              <p className={cn("text-[14px] truncate", selectedIndustry ? "text-[#333333]" : "text-[#bbbbbb]")}>
                {selectedIndustry || "Select industry"}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {selectedIndustry && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setSelectedIndustry(""); }}
                  className="text-[#aaa] hover:text-[#555]"
                >
                  <X size={14} />
                </button>
              )}
              <ChevronDown size={14} className={cn("text-[#aaa] transition-transform", industryOpen && "rotate-180")} />
            </div>

            {/* Dropdown */}
            {industryOpen && (
              <div className="absolute top-full left-0 mt-2 w-[240px] bg-white rounded-[8px] shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-[#eeeeee] z-50 overflow-hidden">
                <div className="p-2 border-b border-[#f0f0f0]">
                  <input
                    type="text"
                    value={industrySearch}
                    onChange={(e) => setIndustrySearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    placeholder="Search industry..."
                    className="w-full text-[12px] px-2 py-1.5 border border-[#ddd] rounded-[4px] outline-none focus:border-[#263291]"
                  />
                </div>
                <div className="max-h-[200px] overflow-y-auto">
                  {filteredIndustries.map((ind) => (
                    <button
                      key={ind.name}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedIndustry(ind.name);
                        setIndustryOpen(false);
                        setIndustrySearch("");
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-[13px] flex items-center justify-between hover:bg-[#f5f7ff] transition-colors",
                        selectedIndustry === ind.name ? "text-[#263291] font-medium bg-[#f0f3ff]" : "text-[#333]"
                      )}
                    >
                      <span>{ind.name}</span>
                      {ind.count !== undefined && (
                        <span className="text-[11px] text-[#999]">{ind.count}</span>
                      )}
                    </button>
                  ))}
                  {filteredIndustries.length === 0 && (
                    <p className="px-4 py-3 text-[12px] text-[#aaa]">No results found</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Column 3: Location with suggestions */}
          <div
            ref={locRef}
            className={cn("flex flex-row items-center gap-[10px] relative", "md:w-1/4 md:px-6")}
          >
            <MapPin size={20} className="shrink-0 text-[#999999]" />
            <div className="flex-1 min-w-0">
              <p className="text-[#999999] uppercase" style={{ fontSize: "10px", letterSpacing: "0.5px" }}>
                LOCATION
              </p>
              <input
                type="text"
                value={location}
                onChange={(e) => { setLocation(e.target.value); setLocOpen(true); }}
                onFocus={() => setLocOpen(true)}
                onKeyDown={onKeyDown}
                placeholder="City or state"
                className="w-full text-[14px] text-[#333333] outline-none bg-transparent placeholder:text-[#bbbbbb]"
              />
            </div>
            {location && (
              <button type="button" onClick={() => setLocation("")} className="shrink-0 text-[#aaa] hover:text-[#555]">
                <X size={14} />
              </button>
            )}

            {/* Location suggestions */}
            {locOpen && filteredLocations.length > 0 && (
              <div className="absolute top-full left-0 mt-2 w-[240px] bg-white rounded-[8px] shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-[#eeeeee] z-50 overflow-hidden max-h-[200px] overflow-y-auto">
                {filteredLocations.slice(0, 8).map((loc) => (
                  <button
                    key={loc.name}
                    type="button"
                    onClick={() => { setLocation(loc.name); setLocOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#333] hover:bg-[#f5f7ff] transition-colors flex items-center gap-2"
                  >
                    <MapPin size={12} className="text-[#999] shrink-0" />
                    {loc.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search button */}
          <div className="md:pl-6 md:shrink-0">
            <button
              type="button"
              onClick={handleSearch}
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
