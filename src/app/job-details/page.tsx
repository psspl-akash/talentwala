"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Bookmark, Share2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const jobDescriptionRows: [string, string][] = [
  ["Job Title/Designation", "Engineer - Electrical Maintenance"],
  [
    "Job Responsibilities",
    "Candidate should be well versed with Electrical & Related Electronics Work, PLC/SCADA operations, preventive maintenance, and troubleshooting of electrical systems.",
  ],
  ["Work Shift", "N/A"],
  ["Health, Safety and Physical Demand Requirements", "N/A"],
  ["Risks Associated With Job Function", "N/A"],
  ["Sub-Industries", "N/A"],
  ["Required Skills", "Electrical, Maintenance, PLC, SCADA"],
  ["Minimum Education", "Diploma / B.Tech"],
  ["Gender Preference", "Any"],
];

const benefits = ["Soft Skill Training", "First AID"];

const relatedJobs = [
  {
    title: "Engineer - Mechanical Maintenance",
    company: "Steefo Steels LLP",
    location: "Ahmedabad",
    posted: "3 Weeks Ago",
    logo: "/images/companies/steefo-logo.png",
  },
  {
    title: "Manager - Mechanical Maintenance",
    company: "Synerge Paper Industries",
    location: "Ahmedabad",
    posted: "2 Weeks Ago",
    logo: "/images/companies/synerge-logo.png",
  },
];

function JobDetailsContent() {
  const searchParams = useSearchParams();
  // jid available for future data-fetching
  const _jid = searchParams.get("jid");

  return (
    <section className="py-10 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          {/* LEFT COLUMN */}
          <div>
            {/* Job Card */}
            <div className="border-2 border-[#dddddd] rounded-[10px] overflow-hidden">
              {/* Card Header - lavender */}
              <div className="bg-[rgb(244,229,255)] p-4 relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-[12px] text-[#666666]">
                    <Bookmark size={14} />
                    <span>Posted 6 Days Ago</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="bg-[#263291] text-white text-[11px] px-2 py-1 rounded-full">
                      Full-time
                    </span>
                    <span className="bg-[#263291] text-white text-[11px] px-2 py-1 rounded-full">
                      Onsite
                    </span>
                  </div>
                </div>
                {/* Company logo circle - bottom left of header */}
                <div className="absolute -bottom-5 left-4 w-12 h-12 rounded-full bg-white border-2 border-[#dddddd] overflow-hidden flex items-center justify-center">
                  <img
                    src="/images/companies/agile-logo.png"
                    alt="Company"
                    className="w-8 h-8 object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 pt-8">
                <h1 className="text-[20px] font-semibold text-[#111111] mb-1">
                  Engineer - Electrical Maintenance
                </h1>
                <p className="text-[14px] text-[#666666] mb-3">Agile Machineries Pvt Ltd</p>
                <div className="flex gap-4 text-[13px] text-[#666666] mb-3">
                  <span>
                    <strong className="text-[#111111]">5</strong> Applicants
                  </span>
                  <span>
                    <strong className="text-[#111111]">3</strong> Vacancies
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-[13px] text-[#666666] mb-4">
                  <span>0–2 Years</span>
                  <span>₹16,000–20,000 Per Month</span>
                  <span>Ahmedabad, Gujarat</span>
                </div>
                <div className="flex items-center justify-between">
                  <button className="bg-[#eb212d] text-white rounded-[5px] px-5 py-2 text-[14px] font-medium hover:bg-[#c91a25] transition-colors">
                    Quick Apply
                  </button>
                  <Share2 size={18} className="text-[#666666] cursor-pointer" />
                </div>
              </div>
            </div>

            {/* Job Description Section */}
            <div className="mt-6 border border-[#dddddd] rounded-[10px] p-6">
              <h2 className="text-[20px] font-semibold text-[#111111] mb-4">Job Description</h2>
              <table className="w-full text-[14px]">
                <tbody>
                  {jobDescriptionRows.map(([label, value]) => (
                    <tr key={label} className="border-b border-[#f0f0f0]">
                      <td className="py-2 pr-4 text-[#888888] font-medium w-[35%] align-top">
                        {label}
                      </td>
                      <td className="py-2 text-[#333333]">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Benefits & Perks */}
            <div className="mt-4 border border-[#dddddd] rounded-[10px] p-6">
              <h3 className="text-[18px] font-semibold text-[#111111] mb-2">Benefits &amp; Perks</h3>
              <p className="text-[14px] text-[#666666] mb-4">Benefits provided by the employer.</p>
              <div className="flex flex-wrap gap-4">
                {benefits.map((benefit) => (
                  <div
                    key={benefit}
                    className="flex items-center gap-2 border border-[#dddddd] rounded-[8px] px-4 py-2 text-[14px] text-[#333333]"
                  >
                    <span className="text-[#263291]">✓</span>
                    {benefit}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <div>
            <div className="border border-[#dddddd] rounded-[10px] p-5">
              <h3 className="text-[16px] font-semibold text-[#111111] mb-4">
                More Jobs in Maintenance Department from Ahmedabad
              </h3>
              {relatedJobs.map((job, i, arr) => (
                <div
                  key={job.title}
                  className={`flex gap-3 py-4 ${i < arr.length - 1 ? "border-b border-[#f0f0f0]" : ""}`}
                >
                  <div className="w-10 h-10 rounded-full bg-[#f0f0f0] flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={job.logo}
                      alt={job.company}
                      className="w-8 h-8 object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                  <div>
                    <p className="text-[14px] font-medium text-[#111111] leading-5">{job.title}</p>
                    <p className="text-[12px] text-[#666666]">{job.company}</p>
                    <p className="text-[12px] text-[#999999]">
                      {job.location} · {job.posted}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function JobDetailsPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="min-h-screen" />}>
        <JobDetailsContent />
      </Suspense>
      <Footer />
    </>
  );
}
