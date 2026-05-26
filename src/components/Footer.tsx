import Image from "next/image";
import Link from "next/link";

// Social icon SVG paths
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4">
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function AppStoreBadge({ store }: { store: "google" | "apple" }) {
  return (
    <div className="inline-flex h-9 items-center gap-2 rounded-full bg-[#f0f0f0] px-4">
      {store === "google" ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-[#333]" xmlns="http://www.w3.org/2000/svg">
          <path d="M3.18 23.76a2 2 0 001.09-.32l12.35-7.13-2.7-2.7-10.74 10.15zM.5 1.26C.19 1.6 0 2.14 0 2.83v18.34c0 .69.19 1.23.5 1.57l.08.08 10.27-10.27v-.24L.58 1.18.5 1.26zm19.04 11.16l-2.62-1.51-3.02 3.01 3.02 3.01 2.64-1.53c.75-.43.75-1.13-.02-1.98zM4.27.56L16.62 7.69l-2.7 2.7L3.18.24A2 2 0 014.27.56z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-[#333]" xmlns="http://www.w3.org/2000/svg">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
        </svg>
      )}
      <span className="text-[12px] font-medium text-[#333333]">
        {store === "google" ? "Google Play" : "App Store"}
      </span>
    </div>
  );
}

const industries = [
  "Engineering",
  "Metal",
  "Textile",
  "Plastic",
  "Food Processing",
  "Chemicals",
  "Electronics",
  "Pharmaceutical",
  "Packaging",
  "Electricals",
  "Casting & Foundry",
  "Cement",
];

const locations = [
  "Jobs in Ahmedabad",
  "Jobs in Dahod",
  "Jobs in Gandhinagar",
  "Jobs in Mumbai City",
  "Jobs in New Delhi",
  "Jobs in Raipur",
  "Jobs in Rajkot",
  "Jobs in Surat",
  "Jobs in Thane",
  "Jobs in Udaipur",
];

const usefulLinks = [
  { label: "About us", href: "#" },
  { label: "Terms & Conditions", href: "#" },
  { label: "Privacy Policy", href: "#" },
  { label: "Contact us", href: "#" },
  { label: "For Agencies", href: "#", external: true },
];

export function Footer() {
  return (
    <footer className="border-t border-[#dddddd] bg-white">
      <div className="mx-auto max-w-[1260px] px-3">
        {/* Footer Top — Jobs by Industry & Location */}
        <div className="flex flex-col gap-10 py-10 pb-[30px] md:flex-row">
          {/* Jobs by Industries */}
          <div className="flex-1">
            <h3 className="mb-4 text-[16px] font-semibold text-[#111111]">Jobs by Industries</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              {industries.map((industry) => (
                <li key={industry}>
                  <Link
                    href="#"
                    className="text-[14px] text-[#666666] no-underline transition-colors hover:text-[#263291]"
                  >
                    {industry}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Jobs by Locations */}
          <div className="flex-1">
            <h3 className="mb-4 text-[16px] font-semibold text-[#111111]">Jobs by Locations</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              {locations.map((location) => (
                <li key={location}>
                  <Link
                    href="#"
                    className="text-[14px] text-[#666666] no-underline transition-colors hover:text-[#263291]"
                  >
                    {location}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Bottom — 3 columns */}
        <div className="grid grid-cols-1 gap-10 border-t border-[#dddddd] py-[30px] md:grid-cols-3">
          {/* Social / Brand column */}
          <div className="flex flex-col">
            <Link href="/">
              <Image
                src="/images/talentwale-logo.svg"
                alt="Talentwale"
                width={218}
                height={27}
              />
            </Link>
            <p className="my-3 text-[14px] leading-[22px] text-[#666666]">
              Welcome to India&apos;s first artificial intelligence-powered job platform designed
              exclusively for the manufacturing and industrial sectors.
            </p>
            <ul className="flex flex-row gap-3">
              {/* LinkedIn */}
              <li>
                <a
                  href="#"
                  aria-label="LinkedIn"
                  className="flex h-9 w-9 items-center justify-center rounded-full"
                  style={{ backgroundColor: "#0077B5" }}
                >
                  <LinkedInIcon />
                </a>
              </li>
              {/* Instagram */}
              <li>
                <a
                  href="#"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)",
                  }}
                >
                  <InstagramIcon />
                </a>
              </li>
              {/* Facebook */}
              <li>
                <a
                  href="#"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-full"
                  style={{ backgroundColor: "#1877F2" }}
                >
                  <FacebookIcon />
                </a>
              </li>
              {/* YouTube */}
              <li>
                <a
                  href="#"
                  aria-label="YouTube"
                  className="flex h-9 w-9 items-center justify-center rounded-full"
                  style={{ backgroundColor: "#FF0000" }}
                >
                  <YouTubeIcon />
                </a>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="mb-4 text-[16px] font-semibold text-[#111111]">Useful Links</h3>
            <ul className="flex flex-col gap-2">
              {usefulLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 text-[14px] text-[#666666] no-underline transition-colors hover:text-[#263291]"
                    {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {link.label}
                    {link.external && (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-3.5 w-3.5 fill-none stroke-current stroke-2"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* App Store badges */}
          <div className="flex flex-col gap-5">
            {/* Employers */}
            <div>
              <h4 className="mb-1 text-[14px] font-semibold text-[#111111]">
                For Employers : Hire on the go
              </h4>
              <p className="mb-3 text-[13px] text-[#666666]">Get real time updates on our App</p>
              <div className="flex flex-wrap gap-2">
                <AppStoreBadge store="google" />
                <AppStoreBadge store="apple" />
              </div>
            </div>

            {/* Candidates */}
            <div>
              <h4 className="mb-1 text-[14px] font-semibold text-[#111111]">
                For Candidates : Apply on the go
              </h4>
              <p className="mb-3 text-[13px] text-[#666666]">Get real time updates on our App</p>
              <div className="flex flex-wrap gap-2">
                <AppStoreBadge store="google" />
                <AppStoreBadge store="apple" />
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <p className="py-4 text-center text-[12px] text-[#999999]">
          &copy; 2026 talentwale.com. All rights reserved by BIZBNI Ventures Pvt. Ltd.
        </p>
      </div>
    </footer>
  );
}
