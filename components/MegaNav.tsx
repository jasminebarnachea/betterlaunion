"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { portalSections, serviceCategories } from "@/data/public-portal";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

type MegaItem = { title: string; href: string; tag?: string };
type MegaPanel = {
  label: string;
  href: string;
  eyebrow: string;
  description: string;
  items: MegaItem[];
};

function section(slug: string) {
  return (
    portalSections.find((item) => item.slug === slug) || {
      slug,
      eyebrow: "Public Portal",
      title: slug,
      description: "Official public information and datasets for the Province of La Union.",
      links: [],
    }
  );
}

const governmentProfileRoutes:Record<string,string>={
  "Office of the Provincial Governor":"/government/mario-eduardo-ortega",
  "Office of the Provincial Vice Governor":"/government/eric-sibuma",
  "First Congressional District Office":"/government/francisco-paolo-ortega",
  "Second Congressional District Office":"/government/dante-garcia",
};

const panels: MegaPanel[] = [
  {
    label: "Services",
    href: "/services",
    eyebrow: section("services").eyebrow,
    description: section("services").description,
    items: serviceCategories.map((category) => ({
      title: category.name,
      href: `/services?category=${category.slug}`,
    })),
  },
  {
    label: "Government",
    href: "/government",
    eyebrow: section("government").eyebrow,
    description: section("government").description,
    items: section("government").links.map((link) => ({
      title: link.title,
      href: governmentProfileRoutes[link.title] || "/government",
      tag: link.tag,
    })),
  },
  {
    label: "Statistics",
    href: "/statistics",
    eyebrow: section("statistics").eyebrow,
    description: section("statistics").description,
    items: section("statistics").links.map((link) => ({
      title: link.title,
      href: link.href,
      tag: link.tag,
    })),
  },
  {
    label: "Tourism",
    href: "/tourism",
    eyebrow: section("tourism").eyebrow,
    description: section("tourism").description,
    items: section("tourism").links.map((link) => ({
      title: link.title,
      href: link.href,
      tag: link.tag,
    })),
  },
  {
    label: "Transparency",
    href: "/transparency",
    eyebrow: section("transparency").eyebrow,
    description: section("transparency").description,
    items: section("transparency").links.map((link) => ({
      title: link.title,
      href: link.href,
      tag: link.tag,
    })),
  },
];

export function MegaNav() {
  const [open, setOpen] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = (index: number) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(index);
    setHovered(index);
  };

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setOpen(null);
      setHovered(null);
    }, 150);
  };

  const active = open !== null ? panels[open] : null;

  return (
    <nav className="mega-nav-minimal" onMouseLeave={scheduleClose}>
      <div className="mega-nav-row">
        <Link href="/#municipalities" className="mega-nav-item" onMouseEnter={scheduleClose}>
          Municipalities
        </Link>
        {panels.map((panel, index) => (
          <Link
            href={panel.href}
            key={panel.label}
            className={`mega-nav-item ${open === index ? "active" : ""}`}
            onMouseEnter={() => show(index)}
            onFocus={() => show(index)}
          >
            {panel.label}
            {hovered === index && (
              <motion.span
                className="mega-nav-pill-active"
                layoutId="mega-nav-pill-active"
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
              />
            )}
          </Link>
        ))}
        <Link href="/map" className="mega-nav-item map-pill-item" onMouseEnter={scheduleClose}>
          3D Map
        </Link>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            className="mega-nav-panel-card"
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onMouseEnter={() => show(open!)}
            onMouseLeave={scheduleClose}
          >
            <div className="mega-nav-panel-grid">
              <div className="mega-panel-sidebar">
                <span className="panel-eyebrow">{active.eyebrow}</span>
                <p className="panel-desc">{active.description}</p>
                <Link href={active.href} className="panel-view-all">
                  All {active.label.toLowerCase()} <HugeiconsIcon icon={ArrowRight01Icon} />
                </Link>
              </div>

              <div className="mega-panel-items-list">
                {active.items.slice(0, 8).map((item) => (
                  <Link
                    href={item.href}
                    key={item.title}
                    className="panel-item-link"
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                  >
                    <div className="panel-item-text">
                      <span className="item-title">{item.title}</span>
                      {item.tag && <span className="item-tag">{item.tag}</span>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default MegaNav;
