"use client";

import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "@/lib/utils";

export type ChartConfig = Record<string, { label?: React.ReactNode; color?: string }>;
const ChartContext = React.createContext<{ config: ChartConfig } | null>(null);

export function ChartContainer({ id, className, children, config, ...props }: React.ComponentProps<"div"> & {
  config: ChartConfig;
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"];
}) {
  const uniqueId = React.useId();
  const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`;
  const colors = Object.fromEntries(Object.entries(config).flatMap(([key, item]) => item.color ? [[`--color-${key}`, item.color]] : [])) as React.CSSProperties;
  return <ChartContext.Provider value={{ config }}><div data-slot="chart" data-chart={chartId}
    className={cn("chart-container", className)} style={colors} {...props}>
    <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
  </div></ChartContext.Provider>;
}

export const ChartTooltip = RechartsPrimitive.Tooltip;
