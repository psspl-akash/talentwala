import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact Us | We're Here to Help!" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
