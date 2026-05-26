"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type TabKey = "large" | "medium" | "small";

interface TabInfo {
  label: string;
  jobs: number;
  vacancies: number;
}

const tabData: Record<TabKey, TabInfo> = {
  large: { label: "Large Scale Industries", jobs: 29, vacancies: 54 },
  medium: { label: "Medium Scale Industries", jobs: 107, vacancies: 532 },
  small: { label: "Small Scale Industries", jobs: 102, vacancies: 187 },
};

interface LogoEntry {
  name: string;
  src: string;
}

const logos: LogoEntry[] = [
  { name: "Agile Machineries Pvt Ltd", src: "/images/companies/agile-machineries.jpg" },
  { name: "Clean Combustion Pvt Ltd.", src: "/images/companies/clean-combustion.png" },
  { name: "Metal Products", src: "/images/companies/metal-products.png" },
  { name: "Parth Equipment Ltd.", src: "/images/companies/parth-equipment.png" },
  { name: "Globe Star Engineers India Pvt Ltd", src: "/images/companies/globe-star-engineers.jpg" },
  { name: "NuGen Machineries Ltd", src: "/images/companies/nugen-machineries.png" },
  { name: "Acro Tech Centre Pvt Ltd", src: "/images/companies/acro-tech.png" },
  { name: "CTM Technical Textiles Limited", src: "/images/companies/ctm-textiles.png" },
  { name: "Parasmani Engineering", src: "/images/companies/parasmani-engineering.jpeg" },
  { name: "Bronco Buildwell Pvt. Ltd.", src: "/images/companies/bronco-buildwell.png" },
];

interface CompanyLogoCardProps {
  entry: LogoEntry;
}

function CompanyLogoCard({ entry }: CompanyLogoCardProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center p-4",
        "border border-[#dddddd] rounded-[10px] bg-white"
      )}
    >
      <Image
        src={entry.src}
        alt={entry.name}
        width={140}
        height={60}
        className="object-contain max-w-[140px] max-h-[60px]"
        unoptimized
      />
    </div>
  );
}

export function TopCompanies() {
  const [activeTab, setActiveTab] = useState<TabKey>("large");

  const currentTab = tabData[activeTab];

  return (
    <section className="py-10">
      <div className="max-w-[1260px] mx-auto px-3">
        <h2 className="text-[36px] font-normal text-[#111111] mb-6 leading-tight">
          Top companies trust us
        </h2>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(Object.entries(tabData) as [TabKey, TabInfo][]).map(([key, info]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                "px-5 py-2 text-sm rounded-[5px] border transition-colors duration-150",
                activeTab === key
                  ? "bg-[#263291] text-white border-[#263291]"
                  : "bg-white text-[#666666] border-[#dddddd] hover:border-[#263291] hover:text-[#263291]"
              )}
            >
              {info.label}
            </button>
          ))}
        </div>

        {/* Scale info */}
        <div className="mb-4">
          <p className="text-sm text-[#666666]">
            Actively hiring for {currentTab.jobs} Jobs / {currentTab.vacancies} Vacancies
          </p>
        </div>

        {/* Logos grid */}
        <div
          className={cn(
            "grid gap-4",
            "grid-cols-2",
            "sm:grid-cols-3",
            "md:grid-cols-4",
            "lg:grid-cols-5",
            "xl:grid-cols-6"
          )}
        >
          {logos.map((entry) => (
            <CompanyLogoCard key={entry.name} entry={entry} />
          ))}
        </div>
      </div>
    </section>
  );
}
