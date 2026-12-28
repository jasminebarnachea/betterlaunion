"use client";

/**
 * Corbel design-system primitives (mono palette), adapted from the Corbel
 * sales dashboard by Code and Chill. This project has no Tailwind, so all
 * layout is expressed with the `.cb-*` classes and inline styles below.
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from "motion/react";

export const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
export const BACK: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const CORBEL_STYLE = `
.cb{
  --cb-bg:#efefed;--cb-mesh-a:#e1e1de;--cb-mesh-b:#f9f9f7;--cb-mesh-c:#e6e6e3;
  --cb-glass:rgba(255,255,255,.64);--cb-glass-2:rgba(255,255,255,.78);--cb-glass-3:rgba(255,255,255,.94);--cb-rim:rgba(255,255,255,.92);
  --cb-float:#fcfcfb;--cb-surface:#fcfcfb;--cb-surface-2:rgba(255,255,255,.55);
  --cb-well:rgba(17,17,17,.06);--cb-line:rgba(17,17,17,.09);--cb-line-2:rgba(17,17,17,.17);
  --cb-shadow:0 1px 0 rgba(255,255,255,.8) inset,0 22px 44px -30px rgba(0,0,0,.22);
  --cb-shadow-pop:0 24px 60px -18px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.08);
  --cb-text:#121212;--cb-muted:#4f4f4c;--cb-faint:#636360;
  --cb-primary:#121212;--cb-primary-2:#a3a39e;--cb-primary-ink:#121212;--cb-primary-soft:#e4e4e1;
  --cb-pill:#121212;--cb-on-pill:#f6f6f4;--cb-dock:#121212;--cb-on-dock:#f6f6f4;
  --cb-sky:#121212;--cb-mint:#ffffff;--cb-lemon:#e2e2de;--cb-coral:#d2d2cd;
  --cb-ocean:#121212;--cb-oc-1:#ffffff;--cb-oc-2:#8e8e89;--cb-oc-3:#cfcfca;--cb-sat:0;
  --cb-c1:#121212;--cb-c2:#b4b4af;--cb-c3:#6a6a66;--cb-c4:#8e8e89;--cb-c5:#c8c8c3;
  --cb-up:#3f3f3c;--cb-up-soft:#e4e4e1;--cb-down:#8f3220;--cb-down-soft:#f8e1da;
  --cb-heat-0:#e8e8e5;--cb-heat-1:#d0d0cc;--cb-heat-2:#a6a6a1;--cb-heat-3:#696965;--cb-heat-4:#121212;
  --background:var(--cb-bg);--foreground:var(--cb-text);--muted-foreground:var(--cb-muted);--border:var(--cb-line);--card:var(--cb-float);
  color-scheme:light;color:var(--cb-text);background:var(--cb-bg);
  font-size:14px;font-weight:500;line-height:1.45;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;
}
.cb *,.cb *::before,.cb *::after{box-sizing:border-box}
.cb button{cursor:pointer}
.cb :focus-visible{outline:2px solid var(--cb-text);outline-offset:2px}
.cb ::selection{background:var(--cb-sky);color:#121212}
.cb-muted{color:var(--cb-muted)}.cb-faint{color:var(--cb-faint)}
.cb-pane{position:relative;min-width:0;border-radius:22px;background:var(--cb-glass);box-shadow:inset 0 0 0 1px var(--cb-rim),var(--cb-shadow)}
.cb-float{background:var(--cb-float);box-shadow:var(--cb-shadow-pop),inset 0 0 0 1px var(--cb-line)}
.cb-well{background:var(--cb-well)}
.cb-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:40px;padding:0 16px;border:0;border-radius:999px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);color:var(--cb-text);font:inherit;font-weight:600;font-size:13.5px;white-space:nowrap;cursor:pointer;transition:background-color .2s,color .2s}
.cb-btn:hover{background:var(--cb-glass-3)}
.cb-btn-ink{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:none}
.cb-btn-ink:hover{background:color-mix(in srgb,var(--cb-pill) 84%,var(--cb-primary))}
.cb-tab{border:0;background:transparent;font:inherit;cursor:pointer}
.cb-tab:hover{color:var(--cb-text)}
.cb-scroll{scrollbar-width:thin;scrollbar-color:var(--cb-line-2) transparent}
.cb-noscroll{scrollbar-width:none}.cb-noscroll::-webkit-scrollbar{display:none}
.cb-mesh{position:fixed;inset:0;z-index:-10;overflow:hidden;pointer-events:none}
@media(min-width:1024px){.cb-mesh{position:absolute}}
.cb-mesh i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.95}
.cb-mesh i:nth-child(1){width:62vmax;height:62vmax;left:-18vmax;top:-24vmax;background:radial-gradient(closest-side,var(--cb-mesh-a),transparent);animation:cb-drift-a 26s ease-in-out infinite alternate}
.cb-mesh i:nth-child(2){width:70vmax;height:70vmax;right:-24vmax;bottom:-30vmax;background:radial-gradient(closest-side,var(--cb-mesh-b),transparent);animation:cb-drift-b 32s ease-in-out infinite alternate}
.cb-mesh i:nth-child(3){width:46vmax;height:46vmax;right:8vmax;top:-16vmax;background:radial-gradient(closest-side,var(--cb-mesh-c),transparent);animation:cb-drift-c 22s ease-in-out infinite alternate}
@keyframes cb-drift-a{to{transform:translate3d(8vmax,6vmax,0) scale(1.08)}}
@keyframes cb-drift-b{to{transform:translate3d(-7vmax,-5vmax,0) scale(1.1)}}
@keyframes cb-drift-c{to{transform:translate3d(-6vmax,7vmax,0) scale(.92)}}
@media (prefers-reduced-motion:reduce){.cb-mesh i{animation:none}}

/* Municipality profile shell layout (no Tailwind in this project). */
.cb-shell{position:relative;isolation:isolate;width:100%;min-width:0;overflow-x:clip}
@media(min-width:1024px){.cb-shell{height:100dvh;overflow:hidden}}
.cb-col{position:relative;display:flex;width:100%;max-width:100rem;height:100%;min-height:0;flex-direction:column}
.cb-topbar{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:14px;padding:16px 16px 12px}
@media(min-width:640px){.cb-topbar{padding-left:24px;padding-right:24px}}
@media(min-width:1024px){.cb-topbar{grid-template-columns:auto minmax(0,1fr) auto;gap:20px;padding:22px 28px}}
.cb-brand{display:inline-flex;min-width:0;align-items:center;gap:10px;border:0;border-radius:14px;background:transparent;padding:0;cursor:pointer;color:inherit;font:inherit;text-align:left}
.cb-brand-mark{display:grid;place-items:center;width:40px;height:40px;flex:none;border-radius:13px;background:var(--cb-pill);color:var(--cb-on-pill)}
.cb-brand-text{display:grid;min-width:0;line-height:1.2;text-align:left}
.cb-brand-name{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px;font-weight:700;letter-spacing:-.02em}
@media(max-width:767.98px){.cb-brand-name{font-size:15px}}
.cb-brand-sub{display:block;white-space:nowrap;font-size:12px;color:var(--cb-muted)}
@media(max-width:1279.98px){.cb-brand-sub{display:none}}
.cb-tabs-slot{display:none}
@media(min-width:1024px){.cb-tabs-slot{display:block;position:relative;min-width:0;justify-self:center}}
.cb-actions{display:flex;align-items:center;gap:10px;justify-self:end}
.cb-pane-scroll{position:relative;flex:1;min-width:0;padding-bottom:150px}
@media(min-width:1024px){.cb-pane-scroll{min-height:0;overflow-y:auto;padding-bottom:48px}}
.cb-content{margin:0 auto;width:100%}
`;

export function Logo({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path d="M4.5 3.5h15v4.2h-4.6v4.4h-4.4v4.4H6.6v4h-2.1z" fill="currentColor" />
    </svg>
  );
}

export interface PillItem<T extends string> {
  id: T;
  label: string;
  count?: number;
  locked?: boolean;
  trail?: ReactNode;
  attrs?: ButtonHTMLAttributes<HTMLButtonElement>;
  current?: boolean;
  sr?: string;
}

const tabBtnStyle = (ink: boolean, on: boolean): CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  whiteSpace: "nowrap",
  borderRadius: 999,
  fontWeight: 600,
  fontSize: 13.5,
  position: "relative",
  zIndex: 1,
  padding: ink ? "10px 16px" : "8px 15px",
  color: on ? (ink ? "var(--cb-on-pill)" : "var(--cb-text)") : "var(--cb-muted)",
  transition: "color .2s",
});

/** Tabs with a pill whose two edges travel on their own. */
export function PillTabs<T extends string>({ items, value, onSelect, label, variant }: {
  items: PillItem<T>[]; value: T | null; onSelect: (v: T) => void; label: string; variant: "ink" | "glass";
}) {
  const track = useRef<HTMLDivElement>(null);
  const l = useMotionValue(0);
  const r = useMotionValue(0);
  const t = useMotionValue(0);
  const b = useMotionValue(0);
  const op = useMotionValue(0);
  const clip = useTransform([l, r, t, b], ([a, c, d, e]) => `inset(${d}px ${c}px ${e}px ${a}px round 999px)`);
  const prev = useRef<[number, number] | null>(null);
  const reduce = useReducedMotion();
  const place = useCallback((animated: boolean) => {
    const box = track.current;
    if (!box) return;
    const el = value ? box.querySelector<HTMLElement>(`[data-tab="${value}"]`) : null;
    if (!el || !el.offsetWidth) { animate(op, 0, { duration: 0.2 }); prev.current = null; return; }
    const W = box.scrollWidth, H = box.offsetHeight;
    const L0 = el.offsetLeft, R0 = W - (el.offsetLeft + el.offsetWidth);
    t.set(el.offsetTop); b.set(H - (el.offsetTop + el.offsetHeight));
    const p = prev.current;
    prev.current = [L0, R0];
    if (!animated || reduce || !p) { l.set(L0); r.set(R0); animate(op, 1, { duration: p || !animated ? 0 : 0.25 }); return; }
    animate(op, 1, { duration: 0.2 });
    const right = L0 > p[0];
    animate(l, L0, { duration: right ? 0.55 : 0.36, ease: right ? IN_OUT : BACK });
    animate(r, R0, { duration: right ? 0.36 : 0.55, ease: right ? BACK : IN_OUT });
  }, [value, reduce, l, r, t, b, op]);
  useLayoutEffect(() => { place(true); }, [place]);
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box);
    return () => ro.disconnect();
  }, [place]);
  const ink = variant === "ink";

  const countStyle = (copy: boolean, on: boolean): CSSProperties => ({
    minWidth: 20,
    borderRadius: 999,
    padding: "0 6px",
    textAlign: "center",
    fontSize: 11,
    fontWeight: 700,
    lineHeight: "18px",
    background: copy && ink ? "rgba(255,255,255,.2)" : "var(--cb-well)",
    color: copy && ink ? "inherit" : on ? "var(--cb-primary-ink)" : "var(--cb-faint)",
  });

  const labelRow = (copy: boolean) =>
    items.map((it) => {
      const on = it.id === value;
      const inner = (
        <>
          {it.label}
          {it.count ? <span style={countStyle(copy, on)}>{it.count}</span> : null}
          {it.locked ? <LockGlyph /> : null}
          {it.trail}
          {!copy && it.locked ? <span className="sr-only">, full template page</span> : null}
          {!copy && it.sr ? <span className="sr-only">{it.sr}</span> : null}
        </>
      );
      const style = tabBtnStyle(ink, on);
      return copy ? (
        <span key={it.id} style={style}>{inner}</span>
      ) : (
        <button
          key={it.id}
          type="button"
          data-tab={it.id}
          aria-current={(it.current ?? on) ? "page" : undefined}
          {...it.attrs}
          onClick={() => onSelect(it.id)}
          className="cb-tab"
          style={style}
        >
          {inner}
        </button>
      );
    });

  return (
    <nav
      aria-label={label}
      className="cb-noscroll"
      style={{
        minWidth: 0,
        maxWidth: "100%",
        overflowX: "auto",
        borderRadius: 999,
        background: "var(--cb-glass)",
        boxShadow: ink
          ? "inset 0 0 0 1px var(--cb-rim)"
          : "inset 0 0 0 1px var(--cb-rim),var(--cb-shadow)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      <div ref={track} style={{ position: "relative", display: "flex", width: "max-content", gap: 2, padding: 4 }}>
        {labelRow(false)}
        <motion.span
          aria-hidden="true"
          style={{
            clipPath: clip,
            opacity: op,
            position: "absolute",
            inset: 0,
            zIndex: 2,
            display: "flex",
            gap: 2,
            padding: 4,
            borderRadius: 999,
            background: ink ? "var(--cb-pill)" : "var(--cb-glass-3)",
            color: ink ? "var(--cb-on-pill)" : "var(--cb-text)",
            pointerEvents: "none",
          }}
        >
          {labelRow(true)}
        </motion.span>
      </div>
    </nav>
  );
}

function LockGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ marginLeft: -2, flex: "none", opacity: 0.55 }}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

/** Letters ride up out of a per-word mask. */
export function RiseTitle({ text, className = "", style }: { text: string; className?: string; style?: CSSProperties }) {
  const words = text.split(" ");
  let n = 0;
  return (
    <h1
      aria-label={text}
      className={className}
      style={{
        margin: 0,
        whiteSpace: "nowrap",
        fontSize: "clamp(30px,2.6vw,40px)",
        fontWeight: 600,
        lineHeight: 1.04,
        letterSpacing: "-0.025em",
        ...style,
      }}
    >
      {words.map((w, wi) => (
        <span key={`${text}-${wi}`} aria-hidden="true">
          <span style={{ display: "inline-block", overflow: "hidden", paddingBottom: ".08em", verticalAlign: "top", marginBottom: "-.08em" }}>
            {[...w].map((c, ci) => {
              const d = n++ * 0.02;
              return (
                <motion.span key={ci} style={{ display: "inline-block" }} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, ease: EXPO, delay: d }}>
                  {c}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}
