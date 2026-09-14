"use client";

import { useId } from "react";
import { MapPinned, PhilippinePeso, Users } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip } from "recharts";

const chartData = {
  population: [20,31,26,48,39,67,55,82,69,88,76,94,86,100,96],
  barangays: [32,38,35,47,44,52,49,61,57,68,62,71,69,78,76],
  income: [18,25,31,38,45,51,58,66,73,79,85,91,96,101,108],
} as const;

type MetricKind = keyof typeof chartData;

export function MiniMetricCard({ label, value, note, kind = "population" }: { label: string; value: string; note: string; kind?: MetricKind }) {
  const Icon = kind === "population" ? Users : kind === "barangays" ? MapPinned : PhilippinePeso;
  const gradientId = `metric-${kind}-${useId().replace(/:/g, "")}`;
  const color = kind === "population" ? "#2563eb" : kind === "barangays" ? "#7c3aed" : "#059669";
  const data = chartData[kind].map((point) => ({ value: point }));

  return (
    <article
      className={`municipality-mini-metric metric-${kind}`}
      style={{ display: "flex", minWidth: 0, minHeight: 126, padding: 16, flexDirection: "column", gap: 10, overflow: "hidden", border: "1px solid #e4e4df", borderRadius: 14, background: "#fafaf8" }}
    >
      <div className="municipality-mini-metric-head" style={{ display: "flex", minWidth: 0, alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <span style={{ display: "flex", minWidth: 0, alignItems: "center", gap: 7 }}><Icon size={16} strokeWidth={1.7} />{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="municipality-mini-area-chart" aria-label={`${label} trend graphic`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 4, bottom: 2, left: 4 }}>
            <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={.3}/><stop offset="100%" stopColor={color} stopOpacity={.04}/></linearGradient></defs>
            <Tooltip cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: "2 2" }} content={({ active }) => active ? <span className="municipality-mini-tooltip">{value}</span> : null} />
            <Area type="monotone" dataKey="value" stroke={color} fill={`url(#${gradientId})`} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: color, stroke: "white", strokeWidth: 2 }} animationDuration={900} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <small>{note}</small>
    </article>
  );
}
