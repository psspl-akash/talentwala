import type { Metadata } from "next";
import { UserPlus, Briefcase, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Employer How It Works | AI Powered Manufacturing Job Platform",
};

interface Step {
  icon: LucideIcon;
  gradient: string;
  title: string;
  desc: string;
  step: number;
}

const steps: Step[] = [
  {
    icon: UserPlus,
    gradient: "bg-gradient-to-br from-[#263291] to-[#4a5fe0]",
    title: "Sign Up",
    desc: "Register an employer account, giving you access to job listings, candidate databases, job postings, and hiring tools. Gain authenticity and visibility for job seekers.",
    step: 1,
  },
  {
    icon: Briefcase,
    gradient: "bg-gradient-to-br from-[#9b59b6] to-[#6c3483]",
    title: "Post Jobs",
    desc: "Create detailed job listings with easy requirements and qualifications. Highlight your company culture and benefits to attract the best candidates. Customize application requirements for better filtering.",
    step: 2,
  },
  {
    icon: Search,
    gradient: "bg-gradient-to-br from-[#f39c12] to-[#e67e22]",
    title: "Search Candidates",
    desc: "Use filters like skills, experience, location to find matching profiles. Review resumes and profiles to identify potential hires efficiently. Advanced search options streamline recruitment.",
    step: 3,
  },
];

export default function EmployerHowItWorksPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="bg-[#263291] py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-[40px] font-bold text-white tracking-wide mb-3">
              FIND QUALIFIED CANDIDATES FAST
            </h1>
            <p className="text-[16px] text-white opacity-90 mb-6">
              We&apos;ll match you with the right talent.
            </p>
            <button
              type="button"
              className="bg-white text-[#263291] px-6 py-3 rounded-[5px] text-[16px] font-semibold hover:bg-gray-100 transition-colors"
            >
              Get Started ↗
            </button>
          </div>
        </section>

        {/* Steps Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <h2 className="text-[32px] font-normal text-[#111111] text-center mb-10">
              How It Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.step}
                    className="bg-white rounded-[10px] p-8 shadow-[0_2px_20px_rgba(0,0,0,0.08)] text-center"
                  >
                    <div
                      className={`w-16 h-16 rounded-full ${step.gradient} flex items-center justify-center mx-auto mb-4`}
                    >
                      <Icon size={28} color="white" />
                    </div>
                    <h3 className="text-[20px] font-semibold text-[#111111] mt-4 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-[14px] text-[#666666] leading-relaxed">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
