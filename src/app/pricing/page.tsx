"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface Plan {
  name: string;
  subtitle: string;
  price: string;
  credits: string;
  creditsNum: number;
  amountPaise: number;
  borderColor: string;
  checkColor: string;
  features: string[];
}

const FREE_PLAN_FEATURES = [
  "1 free job post (no credits needed)",
  "Cannot edit or delete the free job post",
  "No access to candidate unlocks",
  "Upgrade any time to get full access",
];

const PAID_PLANS: Plan[] = [
  {
    name: "Starter",
    subtitle: "Perfect for getting started with hiring.",
    price: "₹5,000",
    credits: "5,000 credits",
    creditsNum: 5000,
    amountPaise: 500000,
    borderColor: "border-[rgb(186,92,255)]",
    checkColor: "text-[rgb(186,92,255)]",
    features: [
      "Post and manage job listings easily",
      "Access candidate applications instantly",
      "Schedule interviews seamlessly",
      "Get smart candidate suggestions",
    ],
  },
  {
    name: "Basic",
    subtitle: "Basic Hiring Plan.",
    price: "₹10,000",
    credits: "12,000 credits",
    creditsNum: 12000,
    amountPaise: 1000000,
    borderColor: "border-[rgb(80,182,255)]",
    checkColor: "text-[rgb(80,182,255)]",
    features: [
      "Spend all credits on job postings",
      "OR use them entirely to unlock candidates",
      "OR mix usage across jobs, candidates, and AI reports",
      "Choose what matters most for your hiring needs",
    ],
  },
  {
    name: "Growth",
    subtitle: "Growing Hiring Plan.",
    price: "₹25,000",
    credits: "30,000 credits",
    creditsNum: 30000,
    amountPaise: 2500000,
    borderColor: "border-[rgb(255,157,123)]",
    checkColor: "text-[rgb(255,157,123)]",
    features: [
      "Allocate credits across multiple job postings",
      "Unlock large volumes of candidate profiles",
      "Use AI reports as needed",
      "Mix and match credit usage without restrictions",
    ],
  },
  {
    name: "Professional",
    subtitle: "Built for hiring at scale.",
    price: "₹50,000",
    credits: "75,000 credits",
    creditsNum: 75000,
    amountPaise: 5000000,
    borderColor: "border-[rgb(105,165,77)]",
    checkColor: "text-[rgb(105,165,77)]",
    features: [
      "Spend credits in any combination",
      "High-volume job posting and candidate unlocking",
      "Extensive use of AI insights and recommendations",
      "Ideal for continuous, large-scale recruitment",
    ],
  },
];

export default function PricingPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentCredits, setCurrentCredits] = useState<number | null>(null);
  const [currentPlan, setCurrentPlan] = useState<string>("Free");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    const userType = localStorage.getItem("tw_user_type");
    if (token && userType === "employer") {
      setIsLoggedIn(true);
      fetch(`${API_BASE}/api/employer/credits`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) {
            setCurrentCredits(d.credits);
            setCurrentPlan(d.plan_name);
          }
        })
        .catch(() => {});
    }
  }, []);

  function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function verifyPayment(
    response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string },
    plan: string
  ) {
    const token = localStorage.getItem("tw_token");
    const res = await fetch(`${API_BASE}/api/employer/purchase/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
        plan,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { credits: number; plan: string; credits_added: number };
      setCurrentCredits(data.credits);
      setCurrentPlan(data.plan);
      setSuccessMsg(
        `Payment successful! ${data.credits_added.toLocaleString("en-IN")} credits added. Total: ${data.credits.toLocaleString("en-IN")} credits.`
      );
      setLoadingPlan(null);
    } else {
      const err = (await res.json().catch(() => ({ detail: "Verification failed" }))) as { detail?: string };
      setErrorMsg(err.detail ?? "Payment verification failed. Please contact support.");
      setLoadingPlan(null);
    }
  }

  async function handleBuyCredits(plan: Plan) {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    setLoadingPlan(plan.name);
    setSuccessMsg(null);
    setErrorMsg(null);

    const token = localStorage.getItem("tw_token");
    const res = await fetch(`${API_BASE}/api/employer/purchase/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ plan: plan.name }),
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({ detail: "Failed to create order" }))) as { detail?: string };
      setErrorMsg(err.detail ?? "Failed to initiate payment. Please try again.");
      setLoadingPlan(null);
      return;
    }

    const data = (await res.json()) as {
      order_id: string;
      amount: number;
      currency: string;
      key_id: string;
      employer_name: string;
      employer_email: string;
    };

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      setErrorMsg("Failed to load payment gateway. Please check your connection.");
      setLoadingPlan(null);
      return;
    }

    const options: Record<string, unknown> = {
      key: data.key_id,
      amount: data.amount,
      currency: data.currency,
      name: "Talentwale.com",
      description: `${plan.name} Plan - Credits`,
      order_id: data.order_id,
      handler: async function (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) {
        await verifyPayment(response, plan.name);
      },
      prefill: { name: data.employer_name, email: data.employer_email },
      theme: { color: "#263291" },
      modal: {
        ondismiss: () => setLoadingPlan(null),
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  }

  return (
    <>
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="bg-[#263291] py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-[48px] font-normal text-white">Pricing Plans</h1>
          </div>
        </section>

        {/* Plans Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <h2 className="text-[32px] text-center text-[#111111] font-normal mb-3">
              Hire smarter with the right plan
            </h2>
            <p className="text-[14px] text-center text-[#666666] mb-3 max-w-2xl mx-auto">
              Smart hiring solutions tailored for growing teams and enterprises. Get flexibility,
              control, and expert support in one place.
            </p>

            {/* Current plan / credits banner */}
            {isLoggedIn && currentCredits !== null && (
              <div className="flex justify-center mb-8">
                <div className="inline-flex items-center gap-3 bg-[#f0f4ff] border border-[#263291]/20 rounded-lg px-5 py-3 text-sm">
                  <span className="text-[#263291] font-semibold">Current Plan:</span>
                  <span className="text-[#333]">{currentPlan}</span>
                  <span className="mx-2 text-[#ccc]">|</span>
                  <span className="text-[#263291] font-semibold">Credits:</span>
                  <span className="text-[#333]">{currentCredits.toLocaleString("en-IN")}</span>
                </div>
              </div>
            )}

            {/* Success / Error messages */}
            {successMsg && (
              <div className="mb-6 max-w-2xl mx-auto bg-green-50 border border-green-300 text-green-800 rounded-lg px-5 py-3 text-sm text-center">
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="mb-6 max-w-2xl mx-auto bg-red-50 border border-red-300 text-red-800 rounded-lg px-5 py-3 text-sm text-center">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {/* Free Plan Card */}
              <div className="bg-white rounded-[10px] p-8 border border-gray-200 flex flex-col relative">
                {currentPlan === "Free" && isLoggedIn && (
                  <span className="absolute top-3 right-3 bg-[#263291] text-white text-[11px] px-2 py-0.5 rounded-full font-medium">
                    Current Plan
                  </span>
                )}
                <h3 className="text-[20px] font-semibold text-[#111111] mb-1">Free</h3>
                <p className="text-[14px] text-[#666666] mb-4">Get started with no commitment.</p>
                <div className="mb-4">
                  <span className="text-[36px] font-bold text-[#263291]">₹0</span>
                  <span className="text-[14px] text-[#666666] ml-2">/ forever</span>
                </div>
                <ul className="flex-1 space-y-2 mb-6">
                  {FREE_PLAN_FEATURES.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-[14px] text-[#555555]">
                      <span className="text-gray-400 font-bold mt-0.5">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="w-full border border-gray-300 text-gray-400 bg-gray-50 rounded-[5px] py-2.5 text-[14px] font-medium text-center cursor-default select-none">
                  Free Plan
                </div>
              </div>

              {/* Paid Plan Cards */}
              {PAID_PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`bg-white rounded-[10px] p-8 border ${plan.borderColor} flex flex-col relative`}
                >
                  {currentPlan === plan.name && isLoggedIn && (
                    <span className="absolute top-3 right-3 bg-[#263291] text-white text-[11px] px-2 py-0.5 rounded-full font-medium">
                      Current Plan
                    </span>
                  )}
                  <h3 className="text-[20px] font-semibold text-[#111111] mb-1">{plan.name}</h3>
                  <p className="text-[14px] text-[#666666] mb-4">{plan.subtitle}</p>
                  <div className="mb-4">
                    <span className="text-[36px] font-bold text-[#263291]">{plan.price}</span>
                    <span className="text-[14px] text-[#666666] ml-2">/ {plan.credits}</span>
                  </div>
                  <ul className="flex-1 space-y-2 mb-6">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-[14px] text-[#555555]">
                        <span className={`${plan.checkColor} font-bold mt-0.5`}>✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <button
                    disabled={loadingPlan === plan.name}
                    onClick={() => handleBuyCredits(plan)}
                    className="w-full border border-[#263291] text-[#263291] bg-transparent rounded-[5px] py-2.5 text-[14px] font-medium hover:bg-[#263291] hover:text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loadingPlan === plan.name
                      ? "Processing..."
                      : isLoggedIn
                      ? "Buy Credits"
                      : "Login to Purchase"}
                  </button>
                </div>
              ))}
            </div>

            {/* Credit usage guide */}
            <div className="mt-12 bg-[#f8f9ff] rounded-xl p-8 max-w-3xl mx-auto">
              <h3 className="text-[20px] font-semibold text-[#111111] mb-4 text-center">
                How Credits Are Used
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-[28px] font-bold text-[#263291]">300</div>
                  <div className="text-[13px] text-[#555] mt-1">credits per job post</div>
                </div>
                <div className="text-center">
                  <div className="text-[28px] font-bold text-[#263291]">100</div>
                  <div className="text-[13px] text-[#555] mt-1">credits per interview scheduled</div>
                </div>
                <div className="text-center">
                  <div className="text-[28px] font-bold text-[#263291]">30</div>
                  <div className="text-[13px] text-[#555] mt-1">credits to unlock 10 candidates</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
