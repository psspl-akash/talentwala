import type { Metadata } from "next";
import { User, FileText, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Candidate How It Works | AI Powered Manufacturing Jobs Platform",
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
    icon: User,
    gradient: "bg-gradient-to-br from-[#263291] to-[#4a5fe0]",
    title: "Sign Up",
    desc: "Register using your email or social media. This creates your account, giving you access to job listings, applications, and notifications. Signing up grants you access to potential employers.",
    step: 1,
  },
  {
    icon: FileText,
    gradient: "bg-gradient-to-br from-[#9b59b6] to-[#6c3483]",
    title: "Profile Creation",
    desc: "Build a comprehensive profile by adding personal details, work experience, education, and skills. A well-crafted profile increases visibility to employers, helping them find you.",
    step: 2,
  },
  {
    icon: Search,
    gradient: "bg-gradient-to-br from-[#f39c12] to-[#e67e22]",
    title: "Job Search",
    desc: "Explore job opportunities using smart filters. Search by location, job type, salary, and experience focus to find the most relevant jobs. Save favorite jobs and set alerts to receive new job postings.",
    step: 3,
  },
];

export default function CandidateHowItWorksPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="bg-[#263291] py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-[40px] font-bold text-white tracking-wide mb-3">
              READY TO GET HIRED?
            </h1>
            <p className="text-[16px] text-white opacity-90 mb-6">
              Create a profile for the best experience.
            </p>
            <button className="bg-[#eb212d] text-white px-6 py-3 rounded-[5px] text-[16px] font-semibold hover:bg-[#c91a25] transition-colors">
              Create a Free Account ↗
            </button>
          </div>
        </section>

        {/* Steps Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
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
                    <p className="text-[14px] text-[#666666] leading-relaxed">
                      {step.desc}
                    </p>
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
