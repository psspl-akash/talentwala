"use client";

import { ArrowUpRight } from "lucide-react";

export function CareerCTA() {
  return (
    <section
      className="career-opportunities-section"
      style={{ padding: "40px 0 110px" }}
    >
      <div
        className="container"
        style={{ maxWidth: "1260px", margin: "0 auto", padding: "0 12px" }}
      >
        <div
          className="career-wrapper"
          style={{
            backgroundImage:
              'url("/images/banner-career-opportunities.png")',
            backgroundSize: "cover",
            backgroundPosition: "center",
            borderRadius: "20px",
            overflow: "hidden",
            padding: "60px 80px",
            minHeight: "300px",
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
        >
          {/* Dark overlay */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              borderRadius: "20px",
            }}
          />

          {/* Content above overlay */}
          <div style={{ position: "relative", zIndex: 10 }}>
            <h2
              style={{
                fontSize: "36px",
                fontWeight: 400,
                color: "white",
                lineHeight: "43.2px",
                maxWidth: "800px",
                margin: 0,
                fontFamily: "'Bricolage Grotesque', sans-serif",
              }}
            >
              Create your free job profile on talentwale.com today and unlock
              exclusive career opportunities pursued by industry peers
            </h2>

            <button
              style={{
                marginTop: "32px",
                backgroundColor: "white",
                color: "#263291",
                borderRadius: "5px",
                padding: "12px 32px",
                fontSize: "16px",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontFamily: "'Bricolage Grotesque', sans-serif",
                transition: "background-color 0.2s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  "#f5f5f5";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  "white";
              }}
            >
              Register Now
              <ArrowUpRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
