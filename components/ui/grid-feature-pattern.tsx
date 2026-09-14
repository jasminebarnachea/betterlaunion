"use client";

import { useId } from "react";

const highlightedSquares = [[7, 1], [9, 2], [8, 4], [10, 5], [7, 6]];

/** Decorative grid from the supplied feature-card reference. */
export function GridFeaturePattern() {
  const patternId = useId();

  return (
    <span className="grid-feature-pattern" aria-hidden="true">
      <svg viewBox="0 0 260 170" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse" x="-12" y="4">
            <path d="M.5 20V.5H20" fill="none" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        {highlightedSquares.map(([x, y], index) => (
          <rect key={index} width="21" height="21" x={x * 20 - 12} y={y * 20 + 4} />
        ))}
      </svg>
    </span>
  );
}

