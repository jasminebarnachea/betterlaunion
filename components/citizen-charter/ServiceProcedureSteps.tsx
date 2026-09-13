import React from "react";
import { CheckCircle2 } from "lucide-react";

export interface ServiceProcedureStepsProps {
  procedure: string[];
  className?: string;
}

export function ServiceProcedureSteps({
  procedure,
  className = "",
}: ServiceProcedureStepsProps) {
  if (!procedure || procedure.length === 0) {
    return (
      <p className="text-sm italic text-muted-foreground">
        Procedure details are confirmed during in-person evaluation at the service counter.
      </p>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <ol className="relative space-y-4 pl-1 before:absolute before:bottom-3 before:left-4 before:top-3 before:w-0.5 before:bg-border">
        {procedure.map((step, idx) => {
          // Parse "Step X: Description" or plain string
          const match = step.match(/^Step\s*(\d+)[:.-]?\s*(.*)$/i);
          const stepNumber = match ? match[1].padStart(2, "0") : String(idx + 1).padStart(2, "0");
          const stepText = match ? match[2] : step;

          return (
            <li key={idx} className="relative flex items-start gap-3.5">
              <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs font-semibold text-foreground ring-4 ring-background shadow-xs">
                {stepNumber}
              </span>
              <div className="flex-1 rounded-xl border bg-muted/40 p-3.5 text-sm leading-relaxed text-foreground transition-all duration-200 hover:border-primary/40">
                <p>{stepText}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="flex items-center gap-2 pt-2 text-xs text-muted-foreground">
        <div className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
          <div className="h-2 w-2 rounded-full bg-primary"></div>
        </div>
        <span>Transaction completed upon release of official document or service clearance.</span>
      </div>
    </div>
  );
}

export default ServiceProcedureSteps;
