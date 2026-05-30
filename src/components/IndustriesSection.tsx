import Image from "next/image";
import Link from "next/link";

const industries = [
  { name: "Paper", image: "/images/industries/paper.png" },
  { name: "Leather", image: "/images/industries/leather.png" },
  { name: "Jewellery", image: "/images/industries/jewellery.png" },
  { name: "Construction", image: "/images/industries/construction.png" },
  { name: "Automobile", image: "/images/industries/automobile.png" },
  { name: "Engineering", image: "/images/industries/engineering.png" },
  { name: "Metal", image: "/images/industries/metal.png" },
  { name: "Textile", image: "/images/industries/textile.png" },
  { name: "Plastic", image: "/images/industries/plastic.png" },
  { name: "Food Processing", image: "/images/industries/food-processing.png" },
  { name: "Chemicals", image: "/images/industries/chemicals.png" },
  { name: "Electronics", image: "/images/industries/electronics.jpg" },
  { name: "Pharmaceutical", image: "/images/industries/pharmaceutical.png" },
  { name: "Packaging", image: "/images/industries/packaging.png" },
  { name: "Electricals", image: "/images/industries/electricals.png" },
  { name: "Casting & Foundry", image: "/images/industries/casting-foundry.png" },
  { name: "Cement", image: "/images/industries/cement.png" },
  { name: "Mining", image: "/images/industries/mining.png" },
  { name: "Petroleum", image: "/images/industries/petroleum.png" },
  { name: "Renewable Energy", image: "/images/industries/renewable-energy.png" },
  { name: "Appliances", image: "/images/industries/appliances.png" },
  { name: "Rubber", image: "/images/industries/rubber.png" },
  { name: "Furniture", image: "/images/industries/furniture.jpg" },
  { name: "Ceramics", image: "/images/industries/ceramics.png" },
  { name: "Glass", image: "/images/industries/glass.png" },
];

// Duplicate 3x for seamless infinite scroll
const tripled = [...industries, ...industries, ...industries];

export function IndustriesSection() {
  return (
    <>
      <style>{`
        @keyframes marquee-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
        .marquee-track {
          animation: marquee-scroll 40s linear infinite;
        }
        .marquee-wrapper:hover .marquee-track {
          animation-play-state: paused;
        }
      `}</style>

      <section
        className="industries-section overflow-hidden"
        style={{ padding: "40px 0 120px" }}
      >
        <div className="max-w-[1260px] mx-auto px-3">
          {/* Heading */}
          <h2
            style={{
              fontSize: "36px",
              fontWeight: 400,
              color: "#111111",
              marginBottom: "32px",
              fontFamily: "var(--font-bricolage, sans-serif)",
            }}
          >
            Industries work for you
          </h2>

          {/* Marquee wrapper */}
          <div className="marquee-wrapper relative overflow-hidden">
            {/* Scrolling track */}
            <div
              className="marquee-track flex flex-row"
              style={{ width: "max-content" }}
            >
              {tripled.map((industry, index) => (
                <Link
                  key={`${industry.name}-${index}`}
                  href={`/jobs-listing?i=${encodeURIComponent(industry.name)}`}
                  className="inline-flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ gap: "8px", padding: "8px 12px" }}
                >
                  <Image
                    src={industry.image}
                    alt={industry.name}
                    width={80}
                    height={100}
                    className="object-contain sm:w-[80px] sm:h-[100px] w-[60px] h-[75px]"
                    style={{ objectFit: "contain" }}
                  />
                  <span
                    style={{
                      fontSize: "12px",
                      color: "#666666",
                      whiteSpace: "nowrap",
                      fontFamily: "var(--font-bricolage, sans-serif)",
                    }}
                  >
                    {industry.name}
                  </span>
                </Link>
              ))}
            </div>

            {/* Bottom white gradient fade */}
            <div
              className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
              style={{
                background:
                  "linear-gradient(rgba(255,255,255,0), rgb(255,255,255))",
              }}
            />
          </div>

          {/* Pagination dots (decorative) */}
          <div
            className="flex justify-center"
            style={{ gap: "8px", marginTop: "24px" }}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: i === 0 ? "#263291" : "#dddddd",
                }}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
