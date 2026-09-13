"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { portalResourceHref, portalSections } from "@/data/public-portal";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowRight01Icon, Menu01Icon } from "@hugeicons/core-free-icons";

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
    href: "/#services",
    eyebrow: "Verified public directory",
    description: "Direct access to provincial offices, hospitals, local governments, public records, and official contacts.",
    items: [
      {title:"Provincial Departments",href:"/official-directory/departments",tag:"Official directory"},
      {title:"Provincial Hospitals",href:"/official-directory/hospitals",tag:"Health network"},
      {title:"City & Municipalities",href:"/official-directory/local-governments",tag:"Local government"},
      {title:"Knowledge Resources Hub",href:"/official-directory/resources",tag:"Public records"},
      {title:"Provincial Contact Directory",href:"/official-directory/contacts",tag:"Public contact"},
    ],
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
    label: "Tourism",
    href: "/tourism",
    eyebrow: section("tourism").eyebrow,
    description: section("tourism").description,
    items: section("tourism").links.map((link) => ({
      title: link.title,
      href: portalResourceHref("tourism", link),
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
      href: portalResourceHref("transparency", link),
      tag: link.tag,
    })),
  },
];

export function MegaNav() {
  const [open, setOpen] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [isExpanded, setExpanded] = useState(true);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastScrollY = useRef(0);
  const collapsedAt = useRef(0);
  const {scrollY}=useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastScrollY.current;
    if (Math.abs(latest - previous) < 8) return; // Prevent micro-scroll jitter
    if (isExpanded && latest > previous && latest > 180) {
      setExpanded(false);
      setOpen(null);
      setHovered(null);
      collapsedAt.current = latest;
    } else if (!isExpanded && latest < previous && collapsedAt.current - latest > 60) {
      setExpanded(true);
    }
    lastScrollY.current = latest;
  });

  const show = (index: number) => {
    if (!isExpanded) return;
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
    <motion.nav
      className={`mega-nav-minimal ${isExpanded ? "expanded" : "collapsed"}`}
      onMouseLeave={scheduleClose}
      initial={{ y: -22, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mega-nav-row">
        <AnimatePresence initial={false} mode="wait">
          {isExpanded ? (
            <motion.div
              className="mega-nav-expanded-content"
              key="expanded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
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
                  <HugeiconsIcon icon={ArrowDown01Icon} className="mega-nav-chevron" />
                  {hovered === index && (
                    <motion.span
                      className="mega-nav-pill-active"
                      layoutId="mega-nav-pill-active"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    />
                  )}
                </Link>
              ))}
            </motion.div>
          ) : (
            <motion.button
              key="collapsed"
              type="button"
              className="mega-nav-expand-button"
              aria-label="Expand navigation"
              onClick={() => setExpanded(true)}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <HugeiconsIcon icon={Menu01Icon} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {active && isExpanded && (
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
                  {active.label === "Services" ? "View verified directory" : `All ${active.label.toLowerCase()}`} <HugeiconsIcon icon={ArrowRight01Icon} />
                </Link>
              </div>

              <div className="mega-panel-items-list">
                {active.items.slice(0, 8).map((item) => (
                  <Link
                    href={item.href}
                    key={item.title}
                    className="panel-item-link"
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
    </motion.nav>
  );
}

export default MegaNav;
