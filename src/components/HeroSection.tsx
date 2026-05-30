"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const STATIC_INDUSTRIES = ["Engineering", "Metal", "Textile", "Plastic", "Food Processing", "Chemicals", "Pharmaceutical", "Automobile", "Other"];
const EXPERIENCE_OPTIONS = ["Fresher (0 yrs)", "1-3 Years", "3-5 Years", "5-10 Years", "10+ Years"];
const STATIC_CITIES = ["Ahmedabad", "Surat", "Rajkot", "Vadodara", "Mumbai", "Pune", "Delhi", "Other"];
const DEPARTMENT_OPTIONS = ["Production", "Sales", "Design", "Maintenance", "Quality", "Finance & Accounts", "Engineering", "Human Resources", "Other"];

interface ApiItem { name: string; count?: number; }

export function HeroSection() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [selections, setSelections] = useState<Record<number, string>>({});
  const [industries, setIndustries] = useState<string[]>(STATIC_INDUSTRIES);
  const [cities, setCities] = useState<string[]>(STATIC_CITIES);

  useEffect(() => {
    async function loadFilters() {
      try {
        const [indRes, locRes] = await Promise.all([
          fetch(`${API_BASE}/api/jobs/industries`),
          fetch(`${API_BASE}/api/jobs/locations`),
        ]);
        if (indRes.ok) {
          const data: ApiItem[] = await indRes.json();
          const names = data.map((d) => d.name).filter(Boolean);
          if (names.length) setIndustries([...names, "Other"]);
        }
        if (locRes.ok) {
          const data: ApiItem[] = await locRes.json();
          // Extract city portion before the comma and deduplicate
          const citySet = new Set<string>();
          data.forEach((d) => {
            const city = d.name.split(",")[0].trim();
            if (city) citySet.add(city);
          });
          const uniqueCities = Array.from(citySet).slice(0, 7);
          if (uniqueCities.length) setCities([...uniqueCities, "Other"]);
        }
      } catch { /* backend offline — keep static */ }
    }
    loadFilters();
  }, []);

  const STEPS = [
    { question: "In which industry you are looking for job?", paramKey: "i", options: industries },
    { question: "How many years of experience do you have?", paramKey: "experience", options: EXPERIENCE_OPTIONS },
    { question: "Which city are you looking for job in?", paramKey: "location", options: cities },
    { question: "What is your department / functional area?", paramKey: "department", options: DEPARTMENT_OPTIONS },
  ];

  const step = STEPS[currentStep - 1];

  function handlePillClick(option: string) {
    setSelections((prev) => ({ ...prev, [currentStep]: option }));
  }

  function handleNext() {
    if (currentStep < 4) {
      setCurrentStep((s) => s + 1);
    } else {
      // Build URL and navigate to jobs listing
      const params = new URLSearchParams();
      STEPS.forEach((s, idx) => {
        const val = selections[idx + 1];
        if (val && val !== "Other") params.set(s.paramKey, val);
      });
      router.push(`/jobs-listing?${params.toString()}`);
    }
  }

  function handleBack() {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  }

  return (
    <section
      className="py-[50px]"
      style={{
        backgroundImage: 'url("/images/home-banner-bg-shape.svg")',
        backgroundRepeat: "no-repeat",
        backgroundPosition: "top right",
      }}
    >
      <div className="max-w-[1260px] mx-auto px-3">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-0">
          {/* ----------------------------------------------------------------
              Left Column
          ---------------------------------------------------------------- */}
          <div className="w-full lg:w-1/2">
            <h1
              className="mb-[50px] text-[32px] md:text-[48px] font-medium leading-[1.2] md:leading-[58px]"
              style={{ color: "#263291", fontFamily: "var(--font-bricolage)" }}
            >
              India&apos;s #1 AI-Powered Job Platform for{" "}
              <span style={{ color: "#eb212d" }}>Manufacturing Sector.</span>
            </h1>

            {/* Multi-step wizard */}
            <div className="question-main-section">
              {/* Progress indicator */}
              <p className="text-[12px] text-[#999] mb-2">
                Step {currentStep} of {STEPS.length}
              </p>

              <h3
                className="text-[20px] font-semibold mb-[30px]"
                style={{ color: "#263291" }}
              >
                {step.question}
              </h3>

              {/* Pill options */}
              <div className="flex flex-wrap gap-[10px]">
                {step.options.map((option) => {
                  const isSelected = selections[currentStep] === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handlePillClick(option)}
                      className={cn(
                        "rounded-[50px] px-4 py-2 text-[14px] cursor-pointer transition-colors",
                        isSelected
                          ? "bg-[#263291] text-white border border-[#263291]"
                          : "bg-white text-[#333333] border border-[#dddddd] hover:border-[#263291] hover:text-[#263291]"
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {/* Back / Next */}
              <div className="flex flex-row gap-5 my-[40px] mb-[70px]">
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="rounded-[5px] px-5 py-2 border border-[#263291] text-[#263291] bg-transparent hover:bg-[#263291] hover:text-white transition-colors"
                  >
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-[5px] px-5 py-2 bg-[#263291] text-white border border-[#263291] hover:bg-[#1c2470] transition-colors"
                >
                  {currentStep === STEPS.length ? "Find Jobs" : "Next"}
                </button>
                {currentStep < STEPS.length && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-[5px] px-3 py-2 text-[13px] text-[#888] hover:text-[#263291] transition-colors"
                  >
                    Skip
                  </button>
                )}
              </div>

              {/* Step indicator dots */}
              <div className="flex flex-row gap-2">
                {STEPS.map((_, idx) => {
                  const dotStep = idx + 1;
                  const isActive = dotStep === currentStep;
                  const isDone = dotStep < currentStep;
                  return (
                    <button
                      key={dotStep}
                      type="button"
                      onClick={() => setCurrentStep(dotStep)}
                      className={cn(
                        "inline-block h-[10px] rounded-full transition-all",
                        isActive ? "w-6 bg-[#263291]" : isDone ? "w-[10px] bg-[#263291]/50" : "w-[10px] bg-[#dddddd]"
                      )}
                      aria-label={`Step ${dotStep}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* ----------------------------------------------------------------
              Right Column — Banner Image + Floating Tags
          ---------------------------------------------------------------- */}
          <div className="hidden lg:flex lg:w-1/2 justify-center">
            <div className="relative" style={{ width: "370px", height: "540px" }}>
              <Image
                src="/images/banner-image.png"
                alt="Talentwale banner"
                width={370}
                height={540}
                priority
                style={{ clipPath: "ellipse(180px 270px at 50% 50%)" }}
              />

              {/* Industry tag — top left */}
              <div
                className="absolute flex items-center justify-center overflow-hidden"
                style={{
                  width: "100px", height: "100px", top: "30px", left: "-30px",
                  borderRadius: "10px", border: "1px solid white",
                  background: "linear-gradient(to bottom, rgba(255,255,255,0), #ffffff)",
                  boxShadow: "rgba(38,50,145,0.2) 0px 24px 50px 0px",
                }}
              >
                <div className="flex flex-col items-center justify-center gap-1 p-2 text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#263291" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  <span className="text-[11px] font-semibold leading-tight" style={{ color: "#263291" }}>
                    {selections[1] || industries[0] || "Engineering"}
                  </span>
                </div>
              </div>

              {/* Experience tag — bottom right */}
              <div
                className="absolute flex items-center justify-center overflow-hidden"
                style={{
                  width: "100px", height: "100px", bottom: "120px", right: "-20px",
                  borderRadius: "10px", border: "1px solid white",
                  background: "linear-gradient(to bottom, rgba(255,255,255,0), #ffffff)",
                  boxShadow: "rgba(38,50,145,0.2) 0px 24px 50px 0px",
                }}
              >
                <div className="flex flex-col items-center justify-center gap-1 p-2 text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#263291" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                  <span className="text-[11px] font-semibold leading-tight" style={{ color: "#111111" }}>
                    {selections[2] || "10+ Years"}
                  </span>
                </div>
              </div>

              {/* Location tag — mid left */}
              <div
                className="absolute flex items-center justify-center px-4 gap-2"
                style={{
                  width: "180px", height: "48px", top: "220px", left: "-60px",
                  borderRadius: "50px", border: "1px solid white",
                  background: "linear-gradient(90deg, rgb(118,186,97), rgba(118,186,97,0.7))",
                  boxShadow: "rgba(38,50,145,0.2) 0px 24px 50px 0px",
                  color: "white", fontSize: "16px", fontWeight: "600",
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{selections[3] || cities[0] || "Ahmedabad"}</span>
              </div>

              {/* Department tag — lower right */}
              <div
                className="absolute flex items-center justify-center px-4 gap-2"
                style={{
                  width: "250px", height: "48px", bottom: "200px", right: "-80px",
                  borderRadius: "50px", border: "1px solid white",
                  background: "linear-gradient(90deg, rgba(50,187,255,0.7), rgb(30,112,153))",
                  boxShadow: "rgba(38,50,145,0.2) 0px 24px 50px 0px",
                  color: "white", fontSize: "16px", fontWeight: "600",
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <span>{selections[4] || "Production"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
