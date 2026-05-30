import type { Metadata } from "next";

export const metadata: Metadata = { title: "Check out our top jobs on Talentwale" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
