export interface Industry {
  name: string;
  image: string;
  slug: string;
}

export interface FeaturedRole {
  title: string;
  description: string;
  theme: "purple" | "blue" | "orange" | "green";
  iconClass: string;
  iconGradient: string;
}

export interface JobCard {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  experience: string;
  salary?: string;
  department: string;
  postedAt: string;
  vacancies: number;
  isSponsored?: boolean;
  tags?: string[];
}

export interface Company {
  name: string;
  logo: string;
  jobCount: number;
  vacancyCount: number;
  slug?: string;
}

export interface Testimonial {
  quote: string;
  personName: string;
  personRole: string;
  companyName: string;
  companyImage: string;
}

export interface NavDropdownItem {
  label: string;
  href: string;
  description?: string;
}
