"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Filter,
  FileText,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CitizenServiceCard, CitizenService } from "./CitizenServiceCard";
import { SourceReference } from "./SourceReference";
import { HowItWorks } from "@/components/ui/how-it-works";
import citizenChartersRaw from "@/data/citizenCharters.json";
import { officialLguCharterSlugs } from "@/data/official-lgu-charters";
import { Breadcrumb1 } from "@/components/ui/breadcrumb-01";
import { OfficialLguDocument } from "./OfficialLguDocument";

export interface LguCharter {
  name: string;
  municipality?: string;
  source: string;
  sourceUrl: string;
  documentTitle?: string;
  lastUpdated?: string;
  dateRetrieved?: string;
  statusMessage?: string;
  services: CitizenService[];
}

export type CitizenChartersMap = Record<string, LguCharter>;

// The JSON uses "municipality" for the name field; we normalize below
const citizenChartersRaw2 = citizenChartersRaw as unknown as Record<
  string,
  Omit<LguCharter, "name"> & { municipality?: string; name?: string }
>;

const citizenCharters: CitizenChartersMap = Object.fromEntries(
  Object.entries(citizenChartersRaw2).map(([slug, data]) => [
    slug,
    { ...data, name: data.name || data.municipality || slug },
  ])
);

export interface CitizenCharterSectionProps {
  municipalitySlug?: string;
  showMunicipalitySelector?: boolean;
  className?: string;
}

export function CitizenCharterSection({
  municipalitySlug = "agoo",
  showMunicipalitySelector = true,
  className = "",
}: CitizenCharterSectionProps) {
  // Currently active LGU
  const [selectedSlug, setSelectedSlug] = useState<string>(municipalitySlug);

  // Search input and office filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOffice, setSelectedOffice] = useState<string>("all");

  // Synchronize when municipalitySlug prop changes
  React.useEffect(() => {
    if (municipalitySlug && citizenCharters[municipalitySlug]) {
      setSelectedSlug(municipalitySlug);
    }
  }, [municipalitySlug]);

  const currentLgu = citizenCharters[selectedSlug] || {
    name: `Municipality of ${selectedSlug.replace(/-/g, " ")}`,
    source: `Official Website of ${selectedSlug.replace(/-/g, " ")}, La Union`,
    sourceUrl: `https://launion.gov.ph/municipality-of-${selectedSlug}/`,
    statusMessage:
      "Citizen's Charter information is currently being collected from the official LGU website.",
    services: [],
  };

  // Extract distinct offices dynamically from this LGU's services
  const distinctOffices = useMemo(() => {
    const set = new Set<string>();
    currentLgu.services.forEach((s) => {
      if (s.office) set.add(s.office);
    });
    return Array.from(set).sort();
  }, [currentLgu]);

  // Filter services by search term and selected office
  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return currentLgu.services.filter((svc) => {
      const matchesOffice =
        selectedOffice === "all" ||
        svc.office.toLowerCase() === selectedOffice.toLowerCase();

      if (!matchesOffice) return false;
      if (!q) return true;

      // Match query against service name, office, description, requirements, or procedures
      const inTitle = svc.serviceName.toLowerCase().includes(q);
      const inOffice = svc.office.toLowerCase().includes(q);
      const inDesc = (svc.description ?? "").toLowerCase().includes(q);
      const inReqs = svc.requirements.some((r) => r.toLowerCase().includes(q));
      const inProc = svc.procedure.some((p) => p.toLowerCase().includes(q));
      const inFees = svc.fees.toLowerCase().includes(q);

      return inTitle || inOffice || inDesc || inReqs || inProc || inFees;
    });
  }, [currentLgu, searchQuery, selectedOffice]);

  const lguList = useMemo(() => {
    return Object.entries(citizenCharters).map(([slug, data]) => ({
      slug,
      name: data.name,
      count: data.services.length,
    }));
  }, []);

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedOffice("all");
  };

  const isUnavailable =
    currentLgu.services.length === 0 || !!currentLgu.statusMessage;

  return (
    <section
      id="citizens-charter"
      className={cn(
        "rounded-3xl border bg-card/60 p-5 sm:p-10 text-card-foreground shadow-xs backdrop-blur-xs",
        "citizen-charter-section rounded-3xl border bg-card/60 p-5 sm:p-10 text-card-foreground shadow-xs backdrop-blur-xs",
        className
      )}
      aria-label="Citizen's Charter Directory"
    >
      {/* Section Header */}
      <div className="citizen-charter-header mb-8 flex flex-col gap-3 border-b pb-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1 font-mono text-xs font-semibold text-primary">
              <FileText className="h-3.5 w-3.5" />
              05 — Citizen&apos;s Charter
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              ARTA RA 11032 Verified
            </span>
          </div>
          <Breadcrumb1
            className="charter-provenance-breadcrumb"
            segments={[
              { label: "05 — Citizen's Charter" },
              { label: "ARTA RA 11032 Verified" },
              { label: `Source: ${currentLgu.source}`, current: true },
            ]}
          />

          {/* Quick LGU Switcher dropdown */}
          {showMunicipalitySelector && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="charter-lgu-select"
                className="font-mono text-xs font-semibold text-muted-foreground"
              >
                Select LGU:
              </label>
              <select
                id="charter-lgu-select"
                value={selectedSlug}
                onChange={(e) => {
                  setSelectedSlug(e.target.value);
                  setSelectedOffice("all");
                }}
                className="rounded-xl border bg-background px-3 py-1.5 font-mono text-xs font-medium text-foreground shadow-xs focus:border-primary focus:outline-none"
              >
                {lguList.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name} {item.count > 0 ? `(${item.count})` : "• Pending"}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {currentLgu.name} Citizen&apos;s Charter
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Official frontline government service standards, documentary requirements,
            step-by-step procedures, statutory fees, and turnaround times extracted
            from official government websites.
          </p>
        </div>

        {/* Official Source Reference Bar */}
        <div className="mt-3">
          <SourceReference
            source={currentLgu.source}
            sourceUrl={currentLgu.sourceUrl}
          />
        </div>
      </div>

      {/* How It Works 3-Step Guide (Requested Component Design) */}
      <div className="mb-10 rounded-2xl border bg-muted/20 p-4 sm:p-8">
        <HowItWorks
          title={`How to avail services in ${currentLgu.name}`}
          subtitle="Follow this standardized 3-step citizen process to prepare documents, complete frontline assessment, and receive official clearances."
          className="py-2 sm:py-4"
        />
      </div>

      {/* Unavailable / Collecting State */}
      {officialLguCharterSlugs.includes(selectedSlug) ? (
        <OfficialLguDocument slug={selectedSlug} />
      ) : isUnavailable ? (
        <div className="py-8">
          <SourceReference
            source={currentLgu.source}
            sourceUrl={currentLgu.sourceUrl}
            isUnavailable={true}
            statusMessage={currentLgu.statusMessage}
          />
        </div>
      ) : (
        <>
          {/* Search and Filters Toolbar */}
          <div className="citizen-service-toolbar mb-8 flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search services in ${currentLgu.name} ("Business Permit", "Birth Certificate", "Health Services")...`}
                  className="w-full rounded-2xl border bg-background py-3 pl-10 pr-16 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-muted px-2 py-1 text-xs font-mono text-muted-foreground hover:text-foreground"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Office Selector Dropdown */}
              {distinctOffices.length > 1 && (
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
                  <select
                    value={selectedOffice}
                    onChange={(e) => setSelectedOffice(e.target.value)}
                    className="rounded-2xl border bg-background px-4 py-3 font-mono text-xs text-foreground shadow-xs focus:border-primary focus:outline-none"
                  >
                    <option value="all">All Offices ({currentLgu.services.length})</option>
                    {distinctOffices.map((office) => (
                      <option key={office} value={office}>
                        {office}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Quick Filter Office Chips */}
            {distinctOffices.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedOffice("all")}
                  className={cn(
                    "rounded-xl px-3.5 py-1.5 font-mono text-xs transition-all duration-200",
                    selectedOffice === "all"
                      ? "bg-primary font-semibold text-primary-foreground shadow-xs"
                      : "border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  All ({currentLgu.services.length})
                </button>
                {distinctOffices.map((office) => {
                  const count = currentLgu.services.filter(
                    (s) => s.office === office
                  ).length;
                  const isSelected = selectedOffice === office;
                  return (
                    <button
                      key={office}
                      type="button"
                      onClick={() => setSelectedOffice(office)}
                      className={cn(
                        "rounded-xl px-3.5 py-1.5 font-mono text-xs transition-all duration-200",
                        isSelected
                          ? "bg-primary font-semibold text-primary-foreground shadow-xs"
                          : "border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {office.replace(/\s*\([^)]*\)/, "")} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Results Count & Clear */}
            <div className="flex items-center justify-between font-mono text-xs text-muted-foreground pt-1">
              <span>
                Showing <strong>{filteredServices.length}</strong> of{" "}
                <strong>{currentLgu.services.length}</strong> services
                {searchQuery && ` for "${searchQuery}"`}
                {selectedOffice !== "all" && ` in ${selectedOffice}`}
              </span>
              {(searchQuery || selectedOffice !== "all") && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Services List */}
          {filteredServices.length > 0 ? (
            <div className="citizen-service-list space-y-5">
              {filteredServices.map((service, index) => (
                <CitizenServiceCard
                  key={`${service.office}-${service.serviceName}-${index}`}
                  service={service}
                  source={currentLgu.source}
                  sourceUrl={currentLgu.sourceUrl}
                  documentTitle={currentLgu.documentTitle}
                  dateRetrieved={currentLgu.dateRetrieved}
                  defaultExpanded={index === 0 && filteredServices.length === 1}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed p-10 text-center bg-muted/20">
              <Search className="mx-auto h-8 w-8 text-muted-foreground" />
              <h3 className="mt-3 text-base font-bold text-foreground">
                No services found matching your criteria
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try searching for broader keywords like &quot;Permit&quot;, &quot;Certificate&quot;,
                &quot;Health&quot;, or &quot;Tax&quot;.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear search &amp; filters
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default CitizenCharterSection;
