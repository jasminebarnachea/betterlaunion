"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { ChevronDown } from "lucide-react";

export type ScrollIslandTopic = { id: string; title: string };

export function ScrollIsland({ topics }: { topics: ScrollIslandTopic[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = scrollable > 0 ? Math.min(100, Math.max(0, window.scrollY / scrollable * 100)) : 0;
      setProgress(nextProgress);
      if (nextProgress <= 0) setIsOpen(false);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setIsOpen(false);
  };

  if (progress <= 0) return null;

  return (
    <MotionConfig transition={{ type: "spring", bounce: .2, duration: .7 }}>
      <div className="homepage-scroll-island" data-open={isOpen}>
        <motion.div className="scroll-island-shell" animate={{ width: isOpen ? 340 : 210, borderRadius: isOpen ? 20 : 24 }}>
          <button type="button" className="scroll-island-trigger" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen}>
            <span className="scroll-island-progress" style={{ background: `conic-gradient(#171717 ${progress}%, #deded9 0)` }}><i /></span>
            <strong>Index</strong>
            <motion.span animate={{ rotate: isOpen ? 180 : 0 }}><ChevronDown /></motion.span>
            <b>{Math.round(progress)}%</b>
          </button>
          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label="Page index">
                {topics.map((topic) => <button type="button" key={topic.id} onClick={() => goTo(topic.id)}>{topic.title}</button>)}
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
      <AnimatePresence>{isOpen && <motion.button type="button" className="scroll-island-backdrop" aria-label="Close page index" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setIsOpen(false)}/>}</AnimatePresence>
    </MotionConfig>
  );
}
