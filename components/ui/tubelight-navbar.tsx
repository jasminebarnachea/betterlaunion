"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type TubelightNavItem = {
  name: string;
  url: string;
  icon: LucideIcon;
};

export function NavBar({ items, className }: { items: TubelightNavItem[]; className?: string }) {
  const [activeTab, setActiveTab] = useState(items[0]?.name || "");

  return (
    <nav className={cn("tubelight-navbar", className)} aria-label="Municipality navigation">
      <div className="tubelight-navbar-track">
        {items.map((item) => {
          const active = activeTab === item.name;
          return (
            <Link
              key={item.name}
              href={item.url}
              onClick={() => setActiveTab(item.name)}
              className={cn("tubelight-navbar-item", active && "active")}
              aria-current={active ? "page" : undefined}
            >
              <span className="tubelight-navbar-label">{item.name}</span>
              {active && (
                <motion.span
                  layoutId="municipality-tubelight-lamp"
                  className="tubelight-lamp"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <i><b /><b /><b /></i>
                </motion.span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default NavBar;
