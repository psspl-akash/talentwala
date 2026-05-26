"use client";

export function JobSeekerBenefits() {
  return (
    <section style={{ padding: "80px 0" }}>
      <div className="max-w-[1260px] mx-auto px-3">
        <div
          className="relative rounded-[20px] overflow-hidden"
          style={{
            minHeight: "500px",
            backgroundImage:
              'url("/images/banner-jobseeker.png")',
            backgroundPosition: "right center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "50% auto",
          }}
        >
          {/* On mobile: hide the background by overriding backgroundSize to 0 via a wrapper trick.
              We use a pseudo-approach: the bg is on the outer div, and on mobile we shrink content to full width. */}
          <div
            className="relative z-10 w-full md:w-1/2"
            style={{ padding: "50px" }}
          >
            <h2
              style={{
                fontSize: "36px",
                fontWeight: 400,
                color: "#111111",
                lineHeight: "43.2px",
                marginBottom: "12px",
              }}
            >
              Turn Your Skills Into Opportunities
            </h2>
            <p
              style={{
                fontSize: "14px",
                color: "#666666",
                lineHeight: "22px",
                margin: "12px 0 24px",
              }}
            >
              Discover a platform built to connect you with the right employers,
              faster and smarter.
            </p>
            <div style={{ marginBottom: "24px" }}>
              <h3
                style={{
                  fontSize: "20px",
                  fontWeight: 600,
                  color: "#111111",
                  marginBottom: "16px",
                }}
              >
                Why Join Us?
              </h3>
              <ul
                className="space-y-3"
                style={{
                  listStyleType: "disc",
                  paddingLeft: "20px",
                }}
              >
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Access Diverse Opportunities
                  </b>{" "}
                  across leading industries that match your skills and
                  aspirations.
                </li>
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Apply with Ease
                  </b>{" "}
                  using our intuitive, mobile-friendly interface.
                </li>
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Showcase Your Profile
                  </b>{" "}
                  with a professional, standout resume.
                </li>
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Get Tailored Job Matches
                  </b>{" "}
                  designed to fit your career goals.
                </li>
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Connect Directly With Employers
                  </b>{" "}
                  for a faster, smoother hiring journey.
                </li>
              </ul>
            </div>
            <KnowMoreButton />
          </div>
        </div>
      </div>
    </section>
  );
}

export function EmployerBenefits() {
  return (
    <section style={{ padding: "80px 0" }}>
      <div className="max-w-[1260px] mx-auto px-3">
        <div
          className="relative rounded-[20px] overflow-hidden"
          style={{
            minHeight: "500px",
            backgroundImage:
              'url("/images/banner-employers.png")',
            backgroundPosition: "left center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "50% auto",
          }}
        >
          <div
            className="relative z-10 w-full md:w-1/2 md:ml-[50%]"
            style={{ padding: "50px" }}
          >
            <h2
              style={{
                fontSize: "36px",
                fontWeight: 400,
                color: "#111111",
                lineHeight: "43.2px",
                marginBottom: "12px",
              }}
            >
              Hire the Right Talent, Faster and Smarter
            </h2>
            <p
              style={{
                fontSize: "14px",
                color: "#666666",
                lineHeight: "22px",
                margin: "12px 0 24px",
              }}
            >
              Empower your hiring with intelligent tools, targeted filters, and
              a pool of pre-qualified candidates ready to contribute.
            </p>
            <div style={{ marginBottom: "24px" }}>
              <h3
                style={{
                  fontSize: "20px",
                  fontWeight: 600,
                  color: "#111111",
                  marginBottom: "16px",
                }}
              >
                Why Choose Us?
              </h3>
              <ul
                className="space-y-3"
                style={{
                  listStyleType: "disc",
                  paddingLeft: "20px",
                }}
              >
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Access Qualified Talent Instantly
                  </b>{" "}
                  from diverse industries and skill levels.
                </li>
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Streamline Your Hiring
                  </b>{" "}
                  with an efficient, end-to-end recruitment process.
                </li>
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Boost Your Employer Brand
                  </b>{" "}
                  with customizable, standout company profiles.
                </li>
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Recruit Cost-Effectively
                  </b>{" "}
                  with solutions tailored to your hiring needs.
                </li>
                <li
                  style={{
                    fontSize: "14px",
                    color: "#333333",
                    lineHeight: "24px",
                  }}
                >
                  <b style={{ fontWeight: 700, color: "#111111" }}>
                    Simplify Communication &amp; Scheduling
                  </b>{" "}
                  for a smoother candidate experience.
                </li>
              </ul>
            </div>
            <KnowMoreButton />
          </div>
        </div>
      </div>
    </section>
  );
}

function KnowMoreButton() {
  return (
    <button
      type="button"
      className="cursor-pointer transition-colors"
      style={{
        background: "#111111",
        color: "white",
        borderRadius: "5px",
        padding: "10px 24px",
        fontSize: "14px",
        fontWeight: 600,
        border: "none",
      }}
      onMouseOver={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "#333333";
      }}
      onMouseOut={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "#111111";
      }}
    >
      Know More ↗
    </button>
  );
}
