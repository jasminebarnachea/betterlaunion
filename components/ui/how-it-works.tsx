"use client";

import { cn } from "@/lib/utils";
import { Search, Layers, Zap } from "lucide-react";
import type React from "react";

// The props for a single step card
export interface StepCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  benefits: string[];
}

/**
 * A single step card within the "How It Works" section.
 * It displays an icon, title, description, and a list of benefits.
 */
export const StepCard: React.FC<StepCardProps> = ({
  icon,
  title,
  description,
  benefits,
}) => (
  <article
    className={cn(
      "how-step-card relative rounded-2xl border bg-card p-6 text-card-foreground transition-all duration-300 ease-in-out",
      "hover:scale-[1.02] hover:shadow-lg hover:border-primary/50 hover:bg-muted/40 sm:hover:scale-105"
    )}
  >
    {/* Icon */}
    <div className="how-step-icon mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary">
      {icon}
    </div>
    {/* Title and Description */}
    <h3 className="how-step-title mb-2 text-xl font-semibold tracking-tight">{title}</h3>
    <p className="how-step-description mb-6 text-sm leading-relaxed text-muted-foreground">{description}</p>
    {/* Benefits List */}
    <ul className="how-step-benefits space-y-3 text-sm">
      {benefits.map((benefit, index) => (
        <li key={index} className="flex items-start gap-3">
          <div className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
            <div className="h-2 w-2 rounded-full bg-primary"></div>
          </div>
          <span className="text-muted-foreground leading-snug">{benefit}</span>
        </li>
      ))}
    </ul>
  </article>
);

export interface HowItWorksProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  subtitle?: string;
  steps?: {
    icon: React.ReactNode;
    title: string;
    description: string;
    benefits: string[];
  }[];
}

/**
 * A responsive "How It Works" section that displays a 3-step process.
 * Styled with shadcn/ui theme variables to support light and dark modes.
 */
export const HowItWorks: React.FC<HowItWorksProps> = ({
  title = "How to avail frontline municipal services",
  subtitle = "Follow this standardized 3-step citizen journey to request documents, pay taxes, and claim municipal permits across La Union LGUs.",
  steps,
  className,
  ...props
}) => {
  const stepsData = steps || [
    {
      icon: <Search className="h-6 w-6" />,
      title: "1. Search & Check Requirements",
      description:
        "Locate your specific municipal service or document and prepare the complete checklist of required clearances and IDs.",
      benefits: [
        "Check required national IDs, barangay clearances, and DTI/SEC registrations",
        "Confirm statutory fees per the official Municipal Revenue Code",
        "Verify standard processing and turnaround times before visiting",
      ],
    },
    {
      icon: <Layers className="h-6 w-6" />,
      title: "2. Submit & Process at Counter",
      description:
        "Proceed to the designated municipal receiving window or One-Stop-Shop counter for verification and assessment.",
      benefits: [
        "Triage and document review at Public Assistance / BPLO counter",
        "Unified regulatory fee assessment (Treasury, Engineering, Health)",
        "Receive official routing slip or queuing reference number",
      ],
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: "3. Settle Fees & Claim Document",
      description:
        "Pay assessed fees at the Municipal Treasurer's Cashier and receive your official certificate, license, or clearance.",
      benefits: [
        "Secure official receipt (OR) as valid proof of payment",
        "Present OR at releasing counter to claim signed documents",
        "Drop accomplished Citizen Feedback Form at the ARTA desk",
      ],
    },
  ];

  return (
    <div
      id="how-it-works"
      className={cn("how-it-works w-full py-8 sm:py-12", className)}
      {...props}
    >
      <div className="how-it-works-inner mx-auto max-w-5xl">
        {/* Section Header */}
        <div className="how-it-works-header mx-auto mb-10 max-w-3xl text-center">
          <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        </div>

        {/* Step Indicators with Connecting Line */}
        <div className="how-step-indicators relative mx-auto mb-8 w-full max-w-4xl px-4">
          <div
            aria-hidden="true"
            className="how-step-line absolute left-[16.6667%] top-1/2 h-0.5 w-[66.6667%] -translate-y-1/2 bg-border"
          ></div>
          {/* Use grid to align numbers with the card grid below */}
          <div className="how-step-numbers relative grid grid-cols-3">
            {stepsData.map((_, index) => (
              <div
                key={index}
                className="how-step-number flex h-8 w-8 items-center justify-center justify-self-center rounded-full bg-muted font-mono text-sm font-semibold text-foreground ring-4 ring-background shadow-xs"
              >
                {index + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Steps Grid */}
        <div className="how-step-grid grid grid-cols-1 gap-6 md:grid-cols-3">
          {stepsData.map((step, index) => (
            <StepCard
              key={index}
              icon={step.icon}
              title={step.title}
              description={step.description}
              benefits={step.benefits}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
