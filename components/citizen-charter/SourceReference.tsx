import React from "react";
import { ShieldCheck, AlertCircle, FileText, Calendar } from "lucide-react";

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
  sourceUrl: _sourceUrl,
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

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3.5 text-xs text-muted-foreground ${className}`}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px]">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            <strong>Source:</strong> <span className="text-foreground">{source}</span>
          </span>
        </div>

        {documentTitle && (
          <div className="flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>
              <strong>Original Document:</strong>{" "}
              <span className="text-foreground font-semibold">{documentTitle}</span>
            </span>
          </div>
        )}

        {dateRetrieved && (
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span>
              <strong>Date Retrieved:</strong> <span className="text-foreground">{dateRetrieved}</span>
            </span>
          </div>
        )}
      </div>

    </div>
  );
}

export default SourceReference;
