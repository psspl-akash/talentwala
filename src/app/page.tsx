import { Navbar } from "@/components/Navbar";
import { AuthRedirect } from "@/components/AuthRedirect";
import { HeroSection } from "@/components/HeroSection";
import { JobSeekerSearch } from "@/components/JobSeekerSearch";
import { FeaturedRoles } from "@/components/FeaturedRoles";
import { IndustriesSection } from "@/components/IndustriesSection";
import { LatestJobs } from "@/components/LatestJobs";
import { JobSeekerBenefits, EmployerBenefits } from "@/components/BenefitsSections";
import { PopularCompanies } from "@/components/PopularCompanies";
import { TopCompanies } from "@/components/TopCompanies";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { CareerCTA } from "@/components/CareerCTA";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <AuthRedirect />
      <Navbar />
      <main>
        <HeroSection />
        <JobSeekerSearch />
        <FeaturedRoles />
        <IndustriesSection />
        <LatestJobs />
        <JobSeekerBenefits />
        <PopularCompanies />
        <EmployerBenefits />
        <TopCompanies />
        <TestimonialsSection />
        <CareerCTA />
      </main>
      <Footer />
    </>
  );
}
