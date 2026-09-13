"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { Search, X, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type MunicipalityOption = {
  name: string;
  slug: string;
  district?: string;
};

export type MunicipalityDialogProps = {
  value: MunicipalityOption;
  onChange: (municipality: MunicipalityOption) => void;
  municipalities: MunicipalityOption[];
  title?: string;
  className?: string;
};

export function MunicipalityDialog({
  value,
  onChange,
  municipalities,
  title = "Find municipality",
  className,
}: MunicipalityDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => {
    setIsOpen(false);
    setSearch("");
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return municipalities
      .filter(
        (town) =>
          !term ||
          town.name.toLowerCase().includes(term) ||
          (town.district ?? "").toLowerCase().includes(term)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [municipalities, search]);

  // The sticky municipality header uses backdrop-filter, which would otherwise
  // make this fixed overlay position against the header instead of the viewport.
  const overlay = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="muni-dialog-backdrop"
          />

          <div className="muni-dialog-viewport">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              initial={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="muni-dialog-panel"
            >
              <div className="muni-dialog-header">
                <h2>{title}</h2>
                <button type="button" title="Close" onClick={close}>
                  <X size={18} />
                </button>
              </div>

              <div className="muni-dialog-search">
                <Search size={16} />
                <input
                  autoFocus
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by municipality or district"
                />
              </div>

              <div className="muni-dialog-list">
                {filtered.length === 0 ? (
                  <div className="muni-dialog-empty">No municipalities found</div>
                ) : (
                  filtered.map((town) => (
                    <button
                      type="button"
                      key={town.slug}
                      onClick={() => {
                        onChange(town);
                        close();
                      }}
                      className={cn(
                        "muni-dialog-option",
                        value.slug === town.slug && "muni-dialog-option-active"
                      )}
                    >
                      <span className="muni-dialog-option-text">
                        <strong>{town.name}</strong>
                        {town.district && <small>{town.district}</small>}
                      </span>
                      {value.slug === town.slug && <Check size={16} />}
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <div className={cn("muni-dialog", className)}>
      <button
        type="button"
        className="muni-dialog-trigger"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <span className="muni-dialog-trigger-name">{value.name}</span>
        <ChevronDown size={16} />
      </button>

      {mounted && createPortal(overlay, document.body)}
    </div>
  );
}

export default MunicipalityDialog;
