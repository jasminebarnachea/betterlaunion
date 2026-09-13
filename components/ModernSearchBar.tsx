"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Search01Icon,
  Cancel01Icon,
  Location01Icon,
  File01Icon,
  Call02Icon,
  ArrowRight01Icon,
  Building03Icon,
} from "@hugeicons/core-free-icons";
import { municipalities } from "@/data/municipalities";
import { portalSections } from "@/data/public-portal";

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category: "municipality" | "service" | "emergency" | "government";
  href: string;
  tag?: string;
}

export function ModernSearchBar({
  onSelectTown,
  className = "",
  placeholder = "Search 20 municipalities, public services, records, hotlines...",
}: {
  onSelectTown?: (slug: string) => void;
  className?: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut ⌘K / Ctrl+K / '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Build searchable database
  const allSearchItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];

    // Municipalities
    municipalities.forEach((m) => {
      items.push({
        id: `town-${m.slug}`,
        title: m.name,
        subtitle: `${m.tagline} · ${m.district} (${m.population.toLocaleString()} residents)`,
        category: "municipality",
        href: `/map?municipality=${m.slug}`,
        tag: m.incomeClass + " Class",
      });
    });

    // Public Services
    portalSections.forEach((section) => {
      section.links.forEach((link) => {
        items.push({
          id: `svc-${link.title}`,
          title: link.title,
          subtitle: link.description,
          category: section.slug === "government" ? "government" : "service",
          href: link.href.startsWith("/") ? link.href : `/${section.slug}`,
          tag: link.tag,
        });
      });
    });

    // Emergency Hotlines
    items.push(
      {
        id: "emg-911",
        title: "National Emergency Response",
        subtitle: "Immediate emergency police, medical, fire rescue",
        category: "emergency",
        href: "tel:911",
        tag: "Hotline 911",
      },
      {
        id: "emg-pdrrmo",
        title: "La Union PDRRMO / Rescue",
        subtitle: "Provincial Disaster Risk Reduction & Management Office (0998 561 1519)",
        category: "emergency",
        href: "tel:09985611519",
        tag: "24/7 Rescue",
      },
      {
        id: "emg-gov",
        title: "Office of the Provincial Governor",
        subtitle: "Provincial Capitol, San Fernando City ((072) 242 5550)",
        category: "emergency",
        href: "tel:0722425550",
        tag: "PGLU Office",
      }
    );

    return items;
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return allSearchItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.tag && item.tag.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [query, allSearchItems]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || !results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selected = results[selectedIndex];
      if (selected) {
        if (selected.href.startsWith("http") || selected.href.startsWith("tel:")) {
          window.open(selected.href, "_blank");
        } else {
          router.push(selected.href);
        }
        setIsOpen(false);
      }
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "municipality":
        return <HugeiconsIcon icon={Location01Icon} />;
      case "service":
        return <HugeiconsIcon icon={File01Icon} />;
      case "emergency":
        return <HugeiconsIcon icon={Call02Icon} />;
      case "government":
        return <HugeiconsIcon icon={Building03Icon} />;
      default:
        return <HugeiconsIcon icon={Search01Icon} />;
    }
  };

  return (
    <div ref={containerRef} className={`modern-search-wrapper ${className}`}>
      {/* 21st.dev style Command Input Bar */}
      <div className={`modern-search-bar ${isOpen ? "focused" : ""}`}>
        <span className="search-icon-slot">
          <HugeiconsIcon icon={Search01Icon} />
        </span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(0);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="modern-search-input"
          aria-label="Search portal"
        />
        {query && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => {
              setQuery("");
              setIsOpen(false);
            }}
            aria-label="Clear search"
          >
            <HugeiconsIcon icon={Cancel01Icon} />
          </button>
        )}
        <div className="search-shortcut-badge" aria-hidden="true">
          <kbd>⌘</kbd>
          <kbd>K</kbd>
        </div>
      </div>

      {/* Floating Search Results Dropdown */}
      {isOpen && results.length > 0 && (
        <div className="search-dropdown-menu animate-fade-in">
          <div className="search-dropdown-header">
            <span>
              <b>{results.length}</b> matches found
            </span>
            <small>Use ↑ ↓ arrows to navigate, Enter to open</small>
          </div>
          <div className="search-results-list">
            {results.map((item, idx) => (
              <div
                key={item.id}
                className={`search-result-row ${selectedIndex === idx ? "selected" : ""}`}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => {
                  if (item.category === "municipality" && onSelectTown) {
                    const match = item.href.match(/municipality=([a-z0-9-]+)/);
                    if (match) onSelectTown(match[1]);
                  }
                  if (item.href.startsWith("http") || item.href.startsWith("tel:")) {
                    window.open(item.href, "_blank");
                  } else {
                    router.push(item.href);
                  }
                  setIsOpen(false);
                }}
              >
                <div className={`result-icon-tag tag-${item.category}`}>
                  {getCategoryIcon(item.category)}
                </div>
                <div className="result-text">
                  <div className="result-title-line">
                    <strong>{item.title}</strong>
                    {item.tag && <span className="result-pill-tag">{item.tag}</span>}
                  </div>
                  <p>{item.subtitle}</p>
                </div>
                <span className="result-arrow">
                  <HugeiconsIcon icon={ArrowRight01Icon} />
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {isOpen && query.trim() && results.length === 0 && (
        <div className="search-dropdown-menu empty-state animate-fade-in">
          <p>No results found for &ldquo;{query}&rdquo;</p>
          <small>Try searching for a municipality name (e.g. San Juan, Agoo), service, or 911.</small>
        </div>
      )}
    </div>
  );
}

export default ModernSearchBar;
