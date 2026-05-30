import type { Metadata } from "next";

export const metadata: Metadata = { title: "Our Vision - Hire Smart & Grow Faster" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
