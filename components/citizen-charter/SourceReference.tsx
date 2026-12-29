import React from "react";
import { ShieldCheck, AlertCircle, ArrowUpRight } from "lucide-react";

export interface SourceReferenceProps {
  source: string;
  sourceUrl: string;
  documentTitle?: string;
  dateRetrieved?: string;
  isUnavailable?: boolean;
  unavailableTitle?: string;
  statusMessage?: string;
  className?: string;
}

export function SourceReference({
  source,
  sourceUrl,
  documentTitle,
  dateRetrieved,
  isUnavailable = false,
  unavailableTitle,
  statusMessage,
  className = "",
}: SourceReferenceProps) {
  if (isUnavailable) {
    return (
      <div
        className={`rounded-2xl border border-amber-200/80 bg-amber-50/70 p-6 text-amber-900 shadow-xs dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200 ${className}`}
        role="status"
      >
        <div className="flex items-start gap-3.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-3">
            <div>
              <h4 className="text-base font-bold tracking-tight">
                {unavailableTitle || "Official Citizen’s Charter publication status"}
              </h4>
              <p className="mt-1 text-sm font-medium leading-relaxed">
                {statusMessage ||
                  "Citizen's Charter information is currently being collected from the official LGU website."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-amber-200/60 pt-3 text-xs dark:border-amber-800/40">
              <span className="font-mono text-amber-800 dark:text-amber-300">
                <strong>Source:</strong> {source}
              </span>
              {documentTitle && (
                <span className="font-mono text-amber-800/90 dark:text-amber-300/90">
                  <strong>Original Document:</strong> {documentTitle}
                </span>
              )}
              {dateRetrieved && (
                <span className="font-mono text-amber-800/80 dark:text-amber-300/80">
                  <strong>Date Retrieved:</strong> {dateRetrieved}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const domain = (() => {
    try {
      return new URL(sourceUrl).hostname.replace(/^www\./, "");
    } catch {
      return sourceUrl.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    }
  })();

  return (
    <div className={className}>
      <a
        href={sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="charter-source-link"
        title={documentTitle || source}
      >
        <ShieldCheck aria-hidden="true" />
        {domain}
        <ArrowUpRight aria-hidden="true" />
      </a>
    </div>
  );
}

export default SourceReference;
