"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { MapPin, Briefcase, IndianRupee, Bookmark } from "lucide-react";

const DEPARTMENTS = [
  "All", "Production", "Design", "Maintenance", "Store / Inventory",
  "Research & Development", "Sales", "Executive Management", "Warehouse",
  "Finance & Accounts", "Marketing", "Purchase", "Engineering", "Quality",
  "Automation", "Logistics & Fleet", "Supply Chain", "Human Resources",
  "EHS", "Tool Room", "Calibration", "EDP / IT", "Admin",
];

// Pastel header colors cycling: purple, blue, peach, green
const HEADER_COLORS = [
  "rgb(244, 229, 255)",
  "rgb(229, 244, 255)",
  "rgb(255, 236, 229)",
  "rgb(216, 246, 203)",
];

interface JobCard {
  title: string;
  company: string;
  logo: string;
  experience: string;
  salary: string;
  location: string;
  department: string;
  posted: string;
  jobType: string;
  sponsored?: boolean;
}

const JOBS: JobCard[] = [
  {
    title: "Engineer – Electrical Maintenance",
    company: "Agile Machineries Pvt Ltd",
    logo: "/images/companies/agile-machineries.jpg",
    experience: "0–2 Years",
    salary: "16,000 – 20,000 Per Month",
    location: "Ahmedabad, Gujarat",
    department: "Maintenance",
    posted: "6 Days Ago",
    jobType: "Full-time",
    sponsored: true,
  },
  {
    title: "Senior Technician – Maintenance",
    company: "Clean Combustion Pvt Ltd.",
    logo: "/images/companies/clean-combustion.png",
    experience: "3–6 Years",
    salary: "Best in Industry",
    location: "Surat, Gujarat",
    department: "Maintenance",
    posted: "3 Days Ago",
    jobType: "Full-time",
  },
  {
    title: "Machine Operator",
    company: "Metal Products",
    logo: "/images/companies/metal-products.png",
    experience: "1–3 Years",
    salary: "10,000 – 15,000 Per Month",
    location: "Mumbai, Maharashtra",
    department: "Production",
    posted: "1 Day Ago",
    jobType: "Full-time",
  },
  {
    title: "Engineer / Executive – Production",
    company: "Parth Equipment Ltd.",
    logo: "/images/companies/parth-equipment.png",
    experience: "2–5 Years",
    salary: "14,000 – 22,000 Per Month",
    location: "Vadodara, Gujarat",
    department: "Production",
    posted: "4 Days Ago",
    jobType: "Full-time",
  },
  {
    title: "Vice President – Sales",
    company: "Globe Star Engineers India Pvt Ltd",
    logo: "/images/companies/globe-star-engineers.jpg",
    experience: "10+ Years",
    salary: "12 L – 15 L Per Year",
    location: "Delhi, India",
    department: "Sales",
    posted: "2 Days Ago",
    jobType: "Full-time",
    sponsored: true,
  },
  {
    title: "Accounts Executive",
    company: "NuGen Machineries Ltd",
    logo: "/images/companies/nugen-machineries.png",
    experience: "2–4 Years",
    salary: "25,000 – 30,000 Per Month",
    location: "Pune, Maharashtra",
    department: "Finance & Accounts",
    posted: "Today",
    jobType: "Full-time",
  },
];

function JobCardItem({ job, colorIndex }: { job: JobCard; colorIndex: number }) {
  const headerBg = HEADER_COLORS[colorIndex % HEADER_COLORS.length];

  return (
    <div
      className="rounded-[10px] overflow-hidden flex flex-col"
      style={{ border: "2px solid #dddddd", background: "#ffffff" }}
    >
      {/* Card Header */}
      <div className="relative px-4 pt-3 pb-10" style={{ backgroundColor: headerBg }}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="text-[#999999] hover:text-[#263291] transition-colors"
              aria-label="Bookmark"
            >
              <Bookmark className="w-4 h-4" />
            </button>
            <span className="text-[12px] text-[#666666]">Posted {job.posted}</span>
          </div>
          <div className="flex items-center gap-1">
            <span
              className="text-[11px] font-medium px-2 py-[2px] rounded-full text-white"
              style={{ backgroundColor: "#263291" }}
            >
              {job.jobType}
            </span>
            <span
              className="text-[11px] font-medium px-2 py-[2px] rounded-full text-white"
              style={{ backgroundColor: "#263291" }}
            >
              Onsite
            </span>
          </div>
        </div>

        {/* Company logo circle */}
        <div
          className="absolute bottom-0 left-4 translate-y-1/2 w-[56px] h-[56px] rounded-full bg-white flex items-center justify-center overflow-hidden"
          style={{ border: "2px solid #dddddd", boxShadow: "0 2px 8px rgba(38,50,145,0.12)" }}
        >
          <Image
            src={job.logo}
            alt={job.company}
            width={48}
            height={48}
            className="object-contain w-full h-full"
            style={{ width: "auto", height: "auto" }}
            onError={(e) => {
              const t = e.currentTarget as HTMLImageElement;
              t.style.display = "none";
              const parent = t.parentElement;
              if (parent) {
                parent.innerHTML = `<span style="font-size:16px;font-weight:700;color:#263291">${job.company.charAt(0)}</span>`;
              }
            }}
          />
        </div>
      </div>

      {/* Card Body */}
      <div className="pt-8 px-4 pb-4 flex flex-col flex-1 gap-2">
        <h3 className="text-[15px] font-semibold leading-tight" style={{ color: "#111111" }}>
          {job.title}
        </h3>
        <p className="text-[13px]" style={{ color: "#666666" }}>
          {job.company}
        </p>

        <div className="flex flex-col gap-[6px] mt-1">
          <div className="flex items-center gap-2 text-[13px]" style={{ color: "#555555" }}>
            <Briefcase className="w-3.5 h-3.5 flex-shrink-0 text-[#263291]" />
            <span>{job.experience}</span>
          </div>
          <div className="flex items-center gap-2 text-[13px]" style={{ color: "#555555" }}>
            <IndianRupee className="w-3.5 h-3.5 flex-shrink-0 text-[#263291]" />
            <span>{job.salary}</span>
          </div>
          <div className="flex items-center gap-2 text-[13px]" style={{ color: "#555555" }}>
            <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-[#263291]" />
            <span>{job.location}</span>
          </div>
        </div>

        <div className="mt-auto pt-3">
          <button
            type="button"
            className="w-full text-[13px] font-semibold py-2 rounded-[5px] border transition-colors hover:bg-[#263291] hover:text-white hover:border-[#263291]"
            style={{ borderColor: "#dddddd", color: "#263291" }}
          >
            Quick Apply
          </button>
        </div>
      </div>
    </div>
  );
}

export function LatestJobs() {
  const [selectedDept, setSelectedDept] = useState("All");

  const displayed = selectedDept === "All"
    ? JOBS
    : JOBS.filter((j) => j.department === selectedDept);

  const showJobs = displayed.length > 0 ? displayed : JOBS;

  return (
    <section className="latest-jobs-section" style={{ padding: "40px 0" }}>
      <div className="max-w-[1260px] mx-auto px-3">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <h2 className="text-[36px] font-normal" style={{ color: "#111111" }}>
            Latest Jobs
          </h2>
          <span className="text-[13px]" style={{ color: "#666666" }}>
            Popular Departments
          </span>
        </div>

        {/* Department tabs */}
        <div
          className="flex flex-row gap-2 mb-6 pb-2"
          style={{ overflowX: "auto", scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {DEPARTMENTS.map((dept) => {
            const isActive = selectedDept === dept;
            return (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={cn(
                  "flex-shrink-0 text-[13px] px-4 py-[6px] rounded-[20px] whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-[#263291] text-white border border-[#263291]"
                    : "bg-transparent text-[#666666] border border-[#dddddd] hover:border-[#263291] hover:text-[#263291]"
                )}
              >
                {dept}
              </button>
            );
          })}
        </div>

        {/* Jobs grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {showJobs.map((job, idx) => (
            <JobCardItem key={`${job.title}-${idx}`} job={job} colorIndex={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
