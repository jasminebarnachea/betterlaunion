"use client";

import React, { useState } from "react";
import {
  Clock,
  Coins,
  Building2,
  PhoneCall,
  ChevronDown,
  FileCheck2,
  ListOrdered,
  Share2,
  Check,
  FileText,
  UserCheck,
  FileSignature,
  Info,
  Layers,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ServiceProcedureSteps } from "./ServiceProcedureSteps";
import { SourceReference } from "./SourceReference";

export interface CitizenService {
  serviceName: string;
  office: string;
  classification?: string;
  whoMayAvail?: string;
  requirements: string[];
  procedure: string[];
  fees: string;
  processingTime: string;
  responsiblePersonnel?: string;
  forms?: string[];
  contactInformation?: string;
  contact?: string;
  description?: string;
  notes?: string;
  completeContent?: string;
}

export interface CitizenServiceCardProps {
  service: CitizenService;
  source: string;
  sourceUrl: string;
  documentTitle?: string;
  dateRetrieved?: string;
  defaultExpanded?: boolean;
  className?: string;
}

export function CitizenServiceCard({
  service,
  source,
  sourceUrl,
  documentTitle,
  dateRetrieved,
  defaultExpanded = false,
  className = "",
}: CitizenServiceCardProps) {
  const [isOpen, setIsOpen] = useState(defaultExpanded);
  const [copied, setCopied] = useState(false);

  const contactText = service.contactInformation || service.contact;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window !== "undefined" && navigator.clipboard) {
      const summaryText = [
        `=== ${service.serviceName.toUpperCase()} ===`,
        `Responsible Office: ${service.office}`,
        service.classification ? `Classification: ${service.classification}` : null,
        service.whoMayAvail ? `Who May Avail: ${service.whoMayAvail}` : null,
        `Processing Time: ${service.processingTime}`,
        `Fees: ${service.fees}`,
        service.responsiblePersonnel ? `Responsible Personnel: ${service.responsiblePersonnel}` : null,
        "\nREQUIREMENTS:",
        ...service.requirements.map((r) => `- ${r}`),
        "\nPROCEDURE:",
        ...service.procedure.map((p) => p),
        service.forms && service.forms.length > 0 ? `\nFORMS: ${service.forms.join(", ")}` : null,
        service.notes ? `\nNOTES & REMARKS: ${service.notes}` : null,
        contactText ? `\nCONTACT: ${contactText}` : null,
        `\nSource: ${source}`,
        documentTitle ? `Original Document: ${documentTitle}` : null,
        sourceUrl ? `URL: ${sourceUrl}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className={cn(
        "relative rounded-2xl border bg-card text-card-foreground transition-all duration-300 ease-in-out",
        "hover:border-primary/50 hover:shadow-md",
        className
      )}
    >
      {/* Card Header (Clickable Accordion Trigger) */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex cursor-pointer flex-col gap-3.5 p-6 sm:p-7"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            {/* Office Icon Container */}
            <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary shadow-xs">
              <Building2 className="h-5 w-5" />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-primary">
                  {service.office}
                </span>
                {service.classification && (
                  <span className="inline-flex items-center gap-1 rounded-md border bg-muted/60 px-2 py-0.5 font-mono text-[10px] font-medium text-foreground">
                    <Layers className="h-2.5 w-2.5" />
                    {service.classification}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                {service.serviceName}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              title="Copy complete service record to clipboard"
              className="rounded-lg border bg-muted/30 p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> : <Share2 className="h-4 w-4" />}
            </button>
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg border bg-muted/30 text-muted-foreground transition-transform duration-200",
                isOpen && "rotate-180 bg-muted text-foreground"
              )}
            >
              <ChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Short description if present */}
        {service.description && (
          <p className="text-sm leading-relaxed text-muted-foreground sm:pl-[3.6rem]">
            {service.description}
          </p>
        )}

        {/* Who May Avail summary if present */}
        {service.whoMayAvail && (
          <div className="flex items-start gap-2 text-xs text-muted-foreground sm:pl-[3.6rem]">
            <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="leading-relaxed">
              <strong className="text-foreground">Who May Avail:</strong> {service.whoMayAvail}
            </span>
          </div>
        )}

        {/* Essential Info Chips (Mono & High-contrast) */}
        <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs sm:pl-[3.6rem]">
          <div className="flex items-center gap-1.5 rounded-lg border bg-muted/50 px-2.5 py-1 text-foreground">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>
              Turnaround: <strong>{service.processingTime}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border bg-muted/50 px-2.5 py-1 text-foreground">
            <Coins className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>
              Fees: <strong>{service.fees}</strong>
            </span>
          </div>

          {service.responsiblePersonnel && (
            <div className="flex items-center gap-1.5 rounded-lg border bg-muted/50 px-2.5 py-1 text-muted-foreground">
              <User className="h-3.5 w-3.5 text-primary" />
              <span>{service.responsiblePersonnel}</span>
            </div>
          )}

          {contactText && (
            <div className="flex items-center gap-1.5 rounded-lg border bg-muted/50 px-2.5 py-1 text-muted-foreground">
              <PhoneCall className="h-3.5 w-3.5 text-primary" />
              <span>{contactText}</span>
            </div>
          )}
        </div>
      </div>

      {/* Expanded Accordion Body */}
      {isOpen && (
        <div className="border-t bg-muted/10 p-6 pt-6 sm:p-7">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Column 1: Documentary Requirements & Forms */}
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                  <FileCheck2 className="h-4 w-4 text-primary" />
                  <span>Checklist of Requirements ({service.requirements.length})</span>
                </div>
                <ul className="space-y-3 text-sm">
                  {service.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
                        <div className="h-2 w-2 rounded-full bg-primary"></div>
                      </div>
                      <span className="text-muted-foreground leading-relaxed">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Required Forms */}
              {service.forms && service.forms.length > 0 && (
                <div className="space-y-2 rounded-xl border bg-card p-4">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold text-foreground">
                    <FileSignature className="h-3.5 w-3.5 text-primary" />
                    <span>Prescribed Government Forms</span>
                  </div>
                  <ul className="space-y-1.5 pl-5 list-disc text-xs text-muted-foreground">
                    {service.forms.map((form, i) => (
                      <li key={i}>{form}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Column 2: Step-by-Step Procedure */}
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                  <ListOrdered className="h-4 w-4 text-primary" />
                  <span>Client Steps &amp; Office Actions</span>
                </div>
                <ServiceProcedureSteps procedure={service.procedure} />
              </div>

              {/* Notes and Remarks */}
              {service.notes && (
                <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
                  <div className="flex items-start gap-2">
                    <Info className="mt-0.5 h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <div>
                      <strong className="font-semibold">Notes &amp; Additional Guidance:</strong>
                      <p className="mt-1 leading-relaxed text-blue-800 dark:text-blue-300">
                        {service.notes}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Official Source Reference */}
          <div className="mt-8 pt-4 border-t">
            <SourceReference
              source={source}
              sourceUrl={sourceUrl}
              documentTitle={documentTitle}
              dateRetrieved={dateRetrieved}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default CitizenServiceCard;
