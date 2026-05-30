"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function AuthRedirect() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("tw_token");
    const userType = localStorage.getItem("tw_user_type");
    if (token && userType === "employer") {
      router.replace("/employer/dashboard");
    }
  }, [router]);

  return null;
}
