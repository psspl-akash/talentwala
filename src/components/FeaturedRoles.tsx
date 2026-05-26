import { Users, Briefcase, Code2, Settings, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface FeaturedRoleCard {
  id: string;
  gradient: string;
  Icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURED_ROLES: FeaturedRoleCard[] = [
  {
    id: "leadership",
    gradient:
      "linear-gradient(135deg, rgb(165,61,255), rgb(195,124,255))",
    Icon: Users,
    title: "Leadership",
    description: "Directors, Heads, VP and other leadership positions",
  },
  {
    id: "management",
    gradient:
      "linear-gradient(135deg, rgb(58,141,255), rgb(93,183,255))",
    Icon: Briefcase,
    title: "Management",
    description: "Managers, Team Leads & Department management roles",
  },
  {
    id: "executive-engineer",
    gradient:
      "linear-gradient(135deg, rgb(255,138,74), rgb(255,180,120))",
    Icon: Code2,
    title: "Executive/Engineer",
    description:
      "Technical experts, engineers & professional contributors",
  },
  {
    id: "operator-technician",
    gradient:
      "linear-gradient(135deg, rgb(99,169,58), rgb(127,200,90))",
    Icon: Settings,
    title: "Operator/Technician",
    description:
      "Skilled operators handling technical & field operations",
  },
];

export function FeaturedRoles() {
  return (
    <section>
      <div className="max-w-[1260px] mx-auto px-3">
        <div className="py-[30px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURED_ROLES.map(({ id, gradient, Icon, title, description }) => (
              <article
                key={id}
                className={cn(
                  "flex flex-row items-start gap-[9px]",
                  "p-4 bg-white rounded-[20px] border border-[#dddddd]",
                  "cursor-pointer",
                  "hover:shadow-lg transition-shadow"
                )}
                style={{
                  boxShadow: "rgba(38,50,145,0.2) 0px 24px 50px 0px",
                }}
              >
                {/* Icon circle */}
                <div
                  className="shrink-0 w-[54px] h-[54px] rounded-full flex items-center justify-center"
                  style={{ background: gradient }}
                  aria-hidden="true"
                >
                  <Icon size={28} color="white" strokeWidth={1.8} />
                </div>

                {/* Text content */}
                <div className="flex-1 min-w-0">
                  <h3
                    className="text-[#111111] font-medium mb-1"
                    style={{ fontSize: "16px" }}
                  >
                    {title}
                  </h3>
                  <p
                    className="text-[#666666]"
                    style={{ fontSize: "12px", lineHeight: "21px" }}
                  >
                    {description}
                  </p>
                </div>

                {/* Arrow */}
                <span className="ml-auto self-start shrink-0 text-[#eb212d] mt-0.5">
                  <ArrowUpRight size={13} aria-hidden="true" />
                </span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
