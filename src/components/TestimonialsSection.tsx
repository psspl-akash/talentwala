"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  image: string;
}

const testimonials: Testimonial[] = [
  {
    quote:
      "As a large-scale bakery and food manufacturing company, we needed people with a blend of production discipline and food safety awareness. TalentWale helped us identify candidates who had hands-on experience in bakery product manufacturing, packaging, and quality assurance. The portal made hiring much smoother and truly understands the food industry's unique workforce needs.",
    name: "Mr. Jagdish",
    role: "General Manager, Kanhai Foods Ltd.",
    image: "/images/testimonials/kanhai-foods.jpg",
  },
  {
    quote:
      "Our company is involved in precision engineering and fabrication work, where accuracy and on-site experience matter the most. TalentWale made it easy to find candidates who were skilled in machine assembly, welding, and toolroom operations. It's a powerful platform that aligns engineering manpower with the exact technical requirements of our industry.",
    name: "Mr. Rajesh Sharma",
    role: "Director, Conquest Engineering Private Limited",
    image: "/images/testimonials/conquest-engineering.jpg",
  },
  {
    quote:
      "Finding the right workforce for plastic manufacturing requires very specific technical skills. TalentWale understood our industry's nuances and helped us connect with candidates who had direct experience in plastic processing and injection moulding. The quality of profiles we received was genuinely impressive.",
    name: "Ms. Priya Patel",
    role: "HR Head, Multiplast Polymer Private Limited",
    image: "/images/testimonials/multiplast-polymers.jpg",
  },
  {
    quote:
      "TalentWale has been a great partner for us in finding fragrance and flavour technologists. The platform understood our niche requirements and connected us with professionals who had experience in the chemical and FMCG sector. Hiring the right talent has become significantly easier since we joined.",
    name: "Mr. Vikram Mehta",
    role: "CEO, Flavaroma Flavours & Fragrances Pvt. Ltd.",
    image: "/images/testimonials/flavaroma-flavours.jpg",
  },
  {
    quote:
      "We deal in precision metal tubes and industrial components, and our hiring needs are highly technical. TalentWale provided us with candidates who had relevant experience in metal fabrication and quality testing. The process was seamless, and the platform really understands what manufacturing companies need.",
    name: "Mr. Anand Trivedi",
    role: "MD, Heavy Metal & Tubes (India) Pvt. Ltd.",
    image: "/images/testimonials/heavy-metal-tubes.jpg",
  },
  {
    quote:
      "As a company providing manpower and facility management services to industrial clients, we have complex and continuous hiring needs. TalentWale helped us source skilled workers and supervisors across multiple trades efficiently. The responsiveness of the platform and the quality of candidate profiles exceeded our expectations.",
    name: "Mr. Suresh Nair",
    role: "Operations Head, Siskon Ventures Pvt. Ltd.",
    image: "/images/testimonials/siskon-ventures.jpg",
  },
];

export function TestimonialsSection() {
  const [active, setActive] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((a) => (a + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const goTo = (index: number) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setActive(index);
    setTimeout(() => setIsAnimating(false), 300);
  };

  const goPrev = () => {
    goTo((active - 1 + testimonials.length) % testimonials.length);
  };

  const goNext = () => {
    goTo((active + 1) % testimonials.length);
  };

  const current = testimonials[active];

  return (
    <section
      className="testimonials-section"
      style={{
        backgroundImage: 'url("/images/bg-shape-line-profile.svg")',
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        padding: "40px 0 110px",
      }}
    >
      <div
        className="container"
        style={{ maxWidth: "1260px", margin: "0 auto", padding: "0 12px" }}
      >
        <h2
          style={{
            fontSize: "36px",
            fontWeight: 400,
            color: "#111111",
            marginBottom: "40px",
            fontFamily: "'Bricolage Grotesque', sans-serif",
          }}
        >
          What our Customers say
        </h2>

        <div className="testimonials-wrapper" style={{ position: "relative" }}>
          {/* Testimonial card */}
          <div
            className="testimonials-track"
            style={{
              maxWidth: "800px",
              margin: "0 auto",
              minHeight: "200px",
            }}
          >
            <div
              key={active}
              style={{
                animation: "fadeIn 0.3s ease-in-out",
              }}
            >
              <p
                style={{
                  fontSize: "16px",
                  lineHeight: "28px",
                  color: "#333333",
                  fontStyle: "italic",
                  margin: 0,
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                }}
              >
                {"“"}
                {current.quote}
                {"”"}
              </p>

              <div
                className="author"
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: "16px",
                  marginTop: "24px",
                }}
              >
                <div
                  style={{
                    width: "64px",
                    height: "64px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: "2px solid #dddddd",
                    flexShrink: 0,
                    position: "relative",
                  }}
                >
                  <Image
                    src={current.image}
                    alt={current.name}
                    width={64}
                    height={64}
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div>
                  <p
                    className="author-name"
                    style={{
                      fontSize: "16px",
                      fontWeight: 600,
                      color: "#111111",
                      margin: 0,
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                    }}
                  >
                    {current.name}
                  </p>
                  <p
                    className="author-role"
                    style={{
                      fontSize: "14px",
                      color: "#666666",
                      margin: 0,
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                    }}
                  >
                    {current.role}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation: arrows + dots */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "16px",
              marginTop: "32px",
            }}
          >
            {/* Prev arrow */}
            <button
              onClick={goPrev}
              aria-label="Previous testimonial"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                border: "1px solid #dddddd",
                background: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <ChevronLeft size={18} color="#333333" />
            </button>

            {/* Dot indicators */}
            <div
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: i === active ? "#263291" : "#dddddd",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    transition: "background 0.2s ease",
                  }}
                />
              ))}
            </div>

            {/* Next arrow */}
            <button
              onClick={goNext}
              aria-label="Next testimonial"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                border: "1px solid #dddddd",
                background: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <ChevronRight size={18} color="#333333" />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}
