"use client";

import { useState } from "react";
import {
  BrainCircuit,
  Factory,
  ShieldCheck,
  Zap,
  HeadphonesIcon,
  DollarSign,
  ChevronDown,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const features = [
  {
    icon: BrainCircuit,
    title: "AI-Powered Matching",
    desc: "Our smart algorithm matches candidates to jobs based on skills, experience, and location for accurate results.",
    gradient: "from-[#263291] to-[#4a5fe0]",
  },
  {
    icon: Factory,
    title: "Manufacturing Focus",
    desc: "Specialized exclusively for the manufacturing sector, ensuring relevant job matches and industry expertise.",
    gradient: "from-[#9b59b6] to-[#6c3483]",
  },
  {
    icon: ShieldCheck,
    title: "Verified Employers",
    desc: "All companies on our platform are pre-screened and verified to ensure authenticity and trust.",
    gradient: "from-[#f39c12] to-[#e67e22]",
  },
  {
    icon: Zap,
    title: "Faster Hiring",
    desc: "Streamlined processes reduce time-to-hire dramatically, getting the right people in the right seats quickly.",
    gradient: "from-[#27ae60] to-[#1e8449]",
  },
  {
    icon: HeadphonesIcon,
    title: "Expert Support",
    desc: "Our dedicated support team is always available to help employers and candidates throughout the hiring journey.",
    gradient: "from-[#eb212d] to-[#c0392b]",
  },
  {
    icon: DollarSign,
    title: "Cost Effective",
    desc: "Flexible credit-based pricing means you only pay for what you use. No subscriptions, no hidden fees.",
    gradient: "from-[#16a085] to-[#0e6655]",
  },
];

const faqs = [
  {
    q: "What is Talentwale?",
    a: "Talentwale is India's first AI-powered job portal for manufacturing industries, connecting skilled professionals with leading manufacturing companies across the country.",
  },
  {
    q: "How do I post a job?",
    a: "Create an employer account, verify your company details, and post your first job. Our AI will immediately start matching qualified candidates to your listing.",
  },
  {
    q: "Is it free to register?",
    a: "Registration is free for both employers and candidates. Employers need credits to post jobs and unlock candidate profiles. Candidates can create profiles and apply for free.",
  },
  {
    q: "Which industries are covered?",
    a: "We cover all manufacturing sectors including Engineering, Textile, Food Processing, Chemicals, Automotive, Pharmaceuticals, and more.",
  },
];

export default function AboutUsPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <Navbar />

      <main>
        {/* 1. Hero Banner */}
        <section className="bg-[#263291] py-20">
          <div className="text-center">
            <h1 className="text-[48px] font-normal text-white">About Us</h1>
          </div>
        </section>

        {/* 2. Why Us Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-[55%_45%] gap-10 items-center">
              {/* LEFT */}
              <div>
                <p className="text-[14px] text-[#eb212d] uppercase font-medium mb-2">Why Us ?</p>
                <h2 className="text-[32px] font-normal text-[#111111] mb-4">
                  Why Should You Choose Talentwale.com?
                </h2>
                <p className="text-[15px] text-[#666666] leading-7">
                  Talentwale.com is India&apos;s exclusive recruitment portal dedicated to the
                  manufacturing sector. We connect skilled professionals with leading manufacturers
                  across India, using AI-powered matching to find the right fit faster. Our platform
                  is built specifically for manufacturing roles — from operators to engineers to
                  plant managers — giving you access to a focused, verified talent pool.
                </p>
              </div>
              {/* RIGHT — placeholder colored block representing team/factory image */}
              <div className="bg-gradient-to-br from-[#263291] to-[#4a5fe0] rounded-[10px] h-64 flex items-center justify-center">
                <span className="text-white text-[16px] opacity-70">Team / Factory Image</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. What Makes Us Different */}
        <section className="py-16 bg-[#f8f9ff]">
          <div className="container mx-auto px-4">
            <h2 className="text-[32px] text-center text-[#111111] font-normal mb-10">
              What Makes Us Different?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f) => (
                <div key={f.title} className="bg-white rounded-[10px] p-6 shadow-sm">
                  <div
                    className={`w-16 h-16 rounded-full bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-4`}
                  >
                    <f.icon size={28} color="white" />
                  </div>
                  <h3 className="text-[18px] font-semibold text-[#111111] mb-2">{f.title}</h3>
                  <p className="text-[14px] text-[#666666] leading-6">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Hire Smart, Grow Faster */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              {/* LEFT — placeholder image */}
              <div className="bg-gradient-to-br from-[#f8f9ff] to-[#e8ecff] rounded-[10px] h-72 flex items-center justify-center border border-[#dddddd]">
                <span className="text-[#263291] text-[16px] opacity-60">Team Meeting Image</span>
              </div>
              {/* RIGHT */}
              <div>
                <h2 className="text-[32px] font-normal text-[#111111] mb-4">
                  Hire Smart, Grow Faster
                </h2>
                <p className="text-[15px] text-[#666666] leading-7 mb-4">
                  Our team works closely with manufacturing companies to understand their unique
                  staffing challenges. We provide end-to-end recruitment support — from job posting
                  to final placement.
                </p>
                <ul className="space-y-2">
                  {[
                    "AI-powered candidate recommendations",
                    "Verified company profiles",
                    "Real-time application tracking",
                    "Dedicated account managers",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-[14px] text-[#555555]">
                      <span className="text-[#263291] font-bold">✓</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Your Vision, Our Platform (CTA) */}
        <section className="py-16 bg-[#263291]">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-[32px] text-white font-normal mb-3">Your Vision, Our Platform</h2>
            <p className="text-[16px] text-white opacity-90 mb-6">
              Partner With Talentwale
            </p>
            <button className="bg-white text-[#263291] rounded-[5px] px-8 py-3 text-[16px] font-semibold hover:bg-gray-100 transition-colors">
              Get Started
            </button>
          </div>
        </section>

        {/* 6. FAQs Accordion */}
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-[32px] text-center text-[#111111] font-normal mb-10">
              Frequently Asked Questions
            </h2>
            {faqs.map((faq, i) => (
              <div key={i} className="border-b border-[#dddddd]">
                <button
                  className="w-full flex justify-between items-center py-4 text-left text-[16px] font-medium text-[#111111]"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  {faq.q}
                  <ChevronDown
                    size={20}
                    className={`text-[#666666] transition-transform ${openFaq === i ? "rotate-180" : ""}`}
                  />
                </button>
                {openFaq === i && (
                  <p className="pb-4 text-[14px] text-[#666666] leading-6">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
