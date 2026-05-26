"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const DEPARTMENTS = [
  "All",
  "Production",
  "Design",
  "Maintenance",
  "Store / Inventory",
  "Research & Development",
  "Sales",
  "Executive Management",
  "Warehouse",
  "Finance & Accounts",
  "Marketing",
  "Purchase",
  "Engineering",
  "Quality",
  "Automation",
  "Logistics & Fleet",
  "Supply Chain",
  "Human Resources",
  "EHS",
  "Tool Room",
  "Calibration",
  "EDP / IT",
  "Admin",
];

interface Job {
  id: string;
  title: string;
  company: string;
  logo: string;
  location: string;
  experience: string;
  salary: string;
  department: string;
  postedAt: string;
  vacancies: number;
  isSponsored: boolean;
}

const jobs: Job[] = [
  {
    id: "1",
    title: "Production Manager",
    company: "Acro Tech Centre Pvt Ltd",
    logo: "/images/companies/acro-tech.png",
    location: "Ahmedabad",
    experience: "5-10 Years",
    salary: "₹4-6 LPA",
    department: "Production",
    postedAt: "2 days ago",
    vacancies: 2,
    isSponsored: true,
  },
  {
    id: "2",
    title: "QA Engineer",
    company: "Kanhai Foods Limited",
    logo: "/images/companies/kanhai-foods.jpg",
    location: "Surat",
    experience: "2-5 Years",
    salary: "₹3-5 LPA",
    department: "Quality",
    postedAt: "1 day ago",
    vacancies: 3,
    isSponsored: false,
  },
  {
    id: "3",
    title: "Maintenance Technician",
    company: "Globe Star Engineers India Pvt Ltd",
    logo: "/images/companies/globe-star-engineers.jpg",
    location: "Mumbai",
    experience: "3-7 Years",
    salary: "₹2-4 LPA",
    department: "Maintenance",
    postedAt: "3 days ago",
    vacancies: 5,
    isSponsored: false,
  },
  {
    id: "4",
    title: "Sales Executive",
    company: "Multiplast Polymer Private Limited",
    logo: "/images/companies/multiplast-polymer.jpg",
    location: "Delhi",
    experience: "1-3 Years",
    salary: "₹2.5-4 LPA",
    department: "Sales",
    postedAt: "Today",
    vacancies: 4,
    isSponsored: false,
  },
  {
    id: "5",
    title: "Purchase Officer",
    company: "Heavy Metal & Tubes (India) Pvt. Ltd.",
    logo: "/images/companies/heavy-metal-tubes.jpg",
    location: "Pune",
    experience: "2-4 Years",
    salary: "₹3-5 LPA",
    department: "Purchase",
    postedAt: "5 days ago",
    vacancies: 1,
    isSponsored: false,
  },
  {
    id: "6",
    title: "HR Manager",
    company: "Siskon Ventures Pvt. Ltd.",
    logo: "/images/companies/siskon-ventures.jpg",
    location: "Rajkot",
    experience: "4-8 Years",
    salary: "₹4-7 LPA",
    department: "Human Resources",
    postedAt: "1 week ago",
    vacancies: 2,
    isSponsored: true,
  },
];

function JobCard({ job }: { job: Job }) {
  return (
    <div
      className="bg-white rounded-xl p-5"
      style={{
        border: "1px solid #dddddd",
        boxShadow: "rgba(38,50,145,0.08) 0px 4px 20px 0px",
      }}
    >
      {/* Top row */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-[10px] items-center">
          <Image
            src={job.logo}
            alt={`${job.company} logo`}
            width={40}
            height={40}
            className="object-contain rounded-lg bg-gray-100 shrink-0"
          />
          <div>
            <p
              className="leading-tight"
              style={{ fontSize: "16px", fontWeight: 600, color: "#111111" }}
            >
              {job.title}
            </p>
            <p
              className="leading-tight mt-0.5"
              style={{ fontSize: "13px", color: "#666666" }}
            >
              {job.company}
            </p>
          </div>
        </div>
        {job.isSponsored && (
          <span
            className="shrink-0 ml-2"
            style={{
              background:
                "linear-gradient(90deg, #263291 0.01%, #eb212d 100.01%)",
              color: "white",
              fontSize: "10px",
              padding: "2px 8px",
              borderRadius: "10px",
              whiteSpace: "nowrap",
            }}
          >
            Sponsored
          </span>
        )}
      </div>

      {/* Tags row */}
      <div className="flex flex-wrap gap-2 mb-3">
        {[job.location, job.experience, job.salary, job.department].map(
          (tag) => (
            <span
              key={tag}
              style={{
                fontSize: "12px",
                padding: "4px 10px",
                borderRadius: "50px",
                border: "1px solid #dddddd",
                color: "#666666",
                background: "#f5f5f5",
              }}
            >
              {tag}
            </span>
          )
        )}
      </div>

      {/* Footer row */}
      <div className="flex justify-between items-center">
        <span style={{ fontSize: "12px", color: "#999999" }}>
          Posted {job.postedAt}
        </span>
        <span style={{ fontSize: "12px", color: "#666666", fontWeight: 500 }}>
          {job.vacancies} {job.vacancies === 1 ? "Vacancy" : "Vacancies"}
        </span>
      </div>
    </div>
  );
}

export function LatestJobs() {
  const [activeTab, setActiveTab] = useState("All");

  return (
    <section style={{ padding: "40px 0", background: "white" }}>
      <div className="max-w-[1260px] mx-auto px-3">
        {/* Header row */}
        <div className="flex items-center justify-between mb-6">
          <h2
            style={{ fontSize: "36px", fontWeight: 400, color: "#111111" }}
          >
            Latest Jobs
          </h2>
          <div className="flex items-center gap-2">
            <span style={{ fontSize: "14px", color: "#666666" }}>
              Popular Departments
            </span>
          </div>
        </div>

        {/* Department tabs */}
        <div
          className="flex flex-row gap-2"
          style={{ overflowX: "auto", scrollbarWidth: "none" }}
        >
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              onClick={() => setActiveTab(dept)}
              className={cn(
                "shrink-0 transition-colors",
                activeTab === dept
                  ? "text-white"
                  : "bg-transparent hover:border-[#263291] hover:text-[#263291]"
              )}
              style={
                activeTab === dept
                  ? {
                      background: "#263291",
                      color: "white",
                      borderRadius: "20px",
                      padding: "6px 16px",
                      fontSize: "13px",
                      whiteSpace: "nowrap",
                      border: "1px solid #263291",
                    }
                  : {
                      background: "transparent",
                      color: "#666666",
                      border: "1px solid #dddddd",
                      borderRadius: "20px",
                      padding: "6px 16px",
                      fontSize: "13px",
                      whiteSpace: "nowrap",
                    }
              }
            >
              {dept}
            </button>
          ))}
        </div>

        {/* Jobs grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </div>
    </section>
  );
}
