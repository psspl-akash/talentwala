import Image from "next/image";
import { cn } from "@/lib/utils";

interface Company {
  name: string;
  logo: string | null;
  jobs: number;
  vacancies: number;
}

const companies: Company[] = [
  { name: "Themis Automation Private Limited", logo: null, jobs: 10, vacancies: 19 },
  { name: "Heavy Metal & Tubes (India) Pvt. Ltd.", logo: "/images/companies/heavy-metal-tubes.jpg", jobs: 7, vacancies: 20 },
  { name: "Siskon Ventures Pvt. Ltd.", logo: "/images/companies/siskon-ventures.jpg", jobs: 7, vacancies: 11 },
  { name: "Multiplast Polymer Private Limited", logo: "/images/companies/multiplast-polymer.jpg", jobs: 7, vacancies: 7 },
  { name: "Alteem Tech Pvt Ltd", logo: null, jobs: 6, vacancies: 13 },
  { name: "Kanhai Foods Limited", logo: "/images/companies/kanhai-foods.jpg", jobs: 6, vacancies: 8 },
  { name: "Flavaroma Flavours & Fragrances Pvt. Ltd.", logo: null, jobs: 6, vacancies: 6 },
  { name: "Ktex Nonwovens Pvt Ltd", logo: null, jobs: 5, vacancies: 10 },
  { name: "Yash Filters Private Limited", logo: "/images/companies/yash-filters.png", jobs: 4, vacancies: 7 },
  { name: "Aashi Group", logo: null, jobs: 3, vacancies: 6 },
  { name: "Conquest Engineering Private Limited", logo: null, jobs: 3, vacancies: 5 },
  { name: "SHRIKE INTERNATIONAL", logo: null, jobs: 3, vacancies: 3 },
  { name: "Akar Industries", logo: null, jobs: 3, vacancies: 3 },
  { name: "Unison Controls Pvt Ltd", logo: null, jobs: 2, vacancies: 35 },
];

function getInitials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

interface CompanyCardProps {
  company: Company;
}

function CompanyCard({ company }: CompanyCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 p-4 cursor-pointer",
        "border border-[#dddddd] rounded-[10px] bg-white",
        "transition-shadow duration-200",
        "hover:shadow-[rgba(38,50,145,0.15)_0px_4px_20px_0px]"
      )}
    >
      <div className="w-40 h-[60px] flex items-center justify-center">
        {company.logo ? (
          <Image
            src={company.logo}
            alt={company.name}
            width={160}
            height={60}
            className="object-contain w-full h-full"
            unoptimized
          />
        ) : (
          <div className="w-[60px] h-[60px] rounded-full bg-gray-100 flex items-center justify-center">
            <span className="text-sm font-semibold text-gray-500">
              {getInitials(company.name)}
            </span>
          </div>
        )}
      </div>
      <p className="text-sm font-medium text-[#111111] text-center leading-snug">
        {company.name}
      </p>
      <p className="text-xs text-[#666666] text-center">
        {company.jobs} Jobs / {company.vacancies} Vacancies
      </p>
    </div>
  );
}

export function PopularCompanies() {
  return (
    <section
      className="py-10 relative"
      style={{
        backgroundImage: 'url("/images/bg-shape-full-line.svg")',
        backgroundPosition: "center center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="max-w-[1260px] mx-auto px-3">
        <div className="mb-6">
          <h2 className="text-[36px] font-normal text-[#111111] leading-tight">
            Discover jobs across popular companies
          </h2>
          <p className="text-sm text-[#666666] mt-1">
            Select a company to explore all available opportunities!
          </p>
        </div>
        <div
          className={cn(
            "grid gap-4",
            "grid-cols-2",
            "sm:grid-cols-3",
            "md:grid-cols-4",
            "lg:grid-cols-5"
          )}
        >
          {companies.map((company) => (
            <CompanyCard key={company.name} company={company} />
          ))}
        </div>
      </div>
    </section>
  );
}
