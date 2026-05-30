"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/employer/Sidebar";
import { TopBar } from "@/components/employer/TopBar";

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    const userType = localStorage.getItem("tw_user_type");
    if (!token || userType !== "employer") {
      router.replace("/login");
      return;
    }
    // Batch both state updates in a single microtask to satisfy the lint rule
    const storedName = localStorage.getItem("tw_user_name") ?? "";
    Promise.resolve().then(() => {
      setName(storedName);
      setReady(true);
    });
  }, [router]);

  if (!ready) {
    return <div className="min-h-screen bg-[#f5f6fa]" />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#f5f6fa]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — hidden on mobile by default, slides in when open */}
      <div className={`
        fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0 lg:z-auto
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <TopBar name={name} onMenuClick={() => setSidebarOpen((p) => !p)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
