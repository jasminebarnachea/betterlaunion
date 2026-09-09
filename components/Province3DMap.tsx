"use client";

import { useState, useMemo } from "react";
import boundaries from "@/data/la-union-municipalities-simplified.json";
import { municipalities, type Municipality } from "@/data/municipalities";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Maximize01Icon,
  Layers01Icon,
} from "@hugeicons/core-free-icons";

type Geometry = { type: string; coordinates: unknown };
type Feature = { properties?: { city_name?: string }; geometry: Geometry };
type Point = [number, number];

const features = boundaries.features as unknown as Feature[];
const allPoints: Point[] = [];
features.forEach((feature) => collectPoints(feature.geometry.coordinates, allPoints));

const minLng = Math.min(...allPoints.map((p) => p[0]));
const maxLng = Math.max(...allPoints.map((p) => p[0]));
const minLat = Math.min(...allPoints.map((p) => p[1]));
const maxLat = Math.max(...allPoints.map((p) => p[1]));

const SVG_WIDTH = 480;
const SVG_HEIGHT = 960;
const PADDING = 28;

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/^city of /, "")
    .replace(/ city$/, "")
    .trim();
}

function collectPoints(value: unknown, result: Point[]) {
  if (!Array.isArray(value)) return;
  if (value.length >= 2 && typeof value[0] === "number" && typeof value[1] === "number") {
    result.push([value[0], value[1]]);
    return;
  }
  value.forEach((item) => collectPoints(item, result));
}

function rings(value: unknown): Point[][] {
  const result: Point[][] = [];
  const visit = (item: unknown) => {
    if (!Array.isArray(item) || !item.length) return;
    if (Array.isArray(item[0]) && typeof item[0][0] === "number") {
      result.push(item as Point[]);
      return;
    }
    item.forEach(visit);
  };
  visit(value);
  return result;
}

function project([lng, lat]: Point): Point {
  return [
    PADDING + ((lng - minLng) / (maxLng - minLng)) * (SVG_WIDTH - PADDING * 2),
    PADDING + ((maxLat - lat) / (maxLat - minLat)) * (SVG_HEIGHT - PADDING * 2),
  ];
}

function geometryPath(geometry: Geometry): string {
  return rings(geometry.coordinates)
    .map(
      (ring) =>
        ring
          .map((point, index) => {
            const [x, y] = project(point);
            return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(" ") + " Z"
    )
    .join(" ");
}

function featureCenter(geometry: Geometry): Point {
  const geometryPoints: Point[] = [];
  collectPoints(geometry.coordinates, geometryPoints);
  const xs = geometryPoints.map((p) => p[0]);
  const ys = geometryPoints.map((p) => p[1]);
  return project([(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]);
}

interface Province3DMapProps {
  hoveredSlug?: string | null;
  selectedSlug?: string | null;
  onHover?: (slug: string | null) => void;
  onSelect?: (slug: string) => void;
  onSelectTown?: (slug: string) => void;
  selectedFilter?: string;
  className?: string;
  focusScale?: number;
  focusLabel?: string;
}

export function Province3DMap({
  hoveredSlug: externalHovered,
  selectedSlug,
  onHover,
  onSelect,
  onSelectTown,
  selectedFilter: externalFilter,
  className = "",
  focusScale = 1.035,
  focusLabel,
}: Province3DMapProps) {
  const [internalHovered, setInternalHovered] = useState<string | null>(null);
  const [internalFilter, setInternalFilter] = useState<string>("all");
  const [pitch, setPitch] = useState<number>(38); // 3D tilt pitch in degrees
  const [rotate, setRotate] = useState<number>(-12); // 3D rotation in degrees
  const [is3DMode, setIs3DMode] = useState<boolean>(true);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });

  const focusedSlug = selectedSlug || null;
  const highlightedSlug = internalHovered || externalHovered || selectedSlug || null;
  const activeFilter = externalFilter !== undefined ? externalFilter : internalFilter;

  const handleHover = (slug: string | null) => {
    setInternalHovered(slug);
    onHover?.(slug);
  };

  const cursorTown=useMemo(()=>internalHovered?municipalities.find((town)=>town.slug===internalHovered)||null:null,[internalHovered]);

  const mapData = useMemo(() => {
    return features
      .map((feature) => {
        const rawName = feature.properties?.city_name || "";
        const town = municipalities.find((item) => normalize(item.name) === normalize(rawName));
        if (!town) return null;
        const [cx, cy] = featureCenter(feature.geometry);
        const path = geometryPath(feature.geometry);
        return {
          town,
          path,
          center: [cx, cy] as Point,
        };
      })
      .filter(Boolean) as { town: Municipality; path: string; center: Point }[];
  }, []);

  const isMatchedByFilter = (town: Municipality) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "d1") return town.district === "1st District";
    if (activeFilter === "d2") return town.district === "2nd District";
    if (activeFilter === "coastal") return town.geography === "coastal";
    if (activeFilter === "highland") return town.geography === "highland" || town.geography === "inland";
    return true;
  };

  const currentPitch = is3DMode ? pitch : 0;
  const currentRotate = is3DMode ? rotate : 0;
  const focusedCenter = mapData.find(({ town }) => town.slug === focusedSlug)?.center;
  const focusX = focusedCenter ? Math.max(-45, Math.min(45, (SVG_WIDTH / 2 - focusedCenter[0]) * 0.18)) : 0;
  const focusY = focusedCenter ? Math.max(-70, Math.min(70, (SVG_HEIGHT / 2 - focusedCenter[1]) * 0.12)) : 0;
  const focusedTown=focusedSlug?municipalities.find((town)=>town.slug===focusedSlug):null;

  const filterChips = [
    { id: "all", label: "All", title: "All 20 LGUs" },
    { id: "d1", label: "1st", title: "1st District (8)" },
    { id: "d2", label: "2nd", title: "2nd District (12)" },
    { id: "coastal", label: "Coast", title: "Coastal (11)" },
    { id: "highland", label: "Highland", title: "Highland & Inland (9)" },
  ];

  return (
    <div className={`province-3d-map-container ${className}`}>
      <div className="map-3d-toolbar-compact">
        <div className="map-3d-toolbar-actions">
          <div className="map-3d-icon-group" role="group" aria-label="Map view controls">
            <button
              type="button"
              className={`map-ctrl-btn map-ctrl-btn-icon ${is3DMode ? "active" : ""}`}
              onClick={() => setIs3DMode(!is3DMode)}
              title={is3DMode ? "Switch to 2D orthographic view" : "Switch to 3D relief view"}
              aria-label={is3DMode ? "Switch to 2D orthographic view" : "Switch to 3D relief view"}
            >
              <HugeiconsIcon icon={Layers01Icon} />
              <span className="map-ctrl-label">{is3DMode ? "3D" : "2D"}</span>
            </button>
            {is3DMode && (
              <button
                type="button"
                className="map-ctrl-btn map-ctrl-btn-icon"
                onClick={() => {
                  setPitch(38);
                  setRotate(-12);
                }}
                title="Reset camera angle"
                aria-label="Reset camera angle"
              >
                <HugeiconsIcon icon={Maximize01Icon} />
              </button>
            )}
          </div>

          <div className="map-3d-filter-chips map-3d-filter-compact" role="group" aria-label="Municipality filters">
            {filterChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className={`filter-chip filter-chip-compact ${activeFilter === chip.id ? "active" : ""}`}
                onClick={() => setInternalFilter(chip.id)}
                title={chip.title}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3D Map Viewport Area */}
      <div
        className="map-3d-stage"
        onPointerMove={(event)=>{
          const bounds=event.currentTarget.getBoundingClientRect();
          setCursorPosition({x:event.clientX-bounds.left,y:event.clientY-bounds.top});
        }}
        onPointerLeave={() => {
          handleHover(null);
        }}
      >
        {selectedSlug&&focusedTown&&focusLabel&&<div className="map-focused-destination" aria-live="polite"><small>Focused destination · {focusedTown.name}</small><strong>{focusLabel}</strong></div>}
        {/* Isometric 3D Layer Wrapper */}
        <div
          className="map-3d-isometric-wrapper"
          style={{
            transform: `translate(${focusX}px, ${focusY}px) perspective(1100px) rotateX(${currentPitch}deg) rotateZ(${currentRotate}deg) scale(${focusedSlug ? focusScale : 1}) translateZ(0)`,
            transition: "transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {/* Base Depth / Extrusion Shadow Layer */}
          {is3DMode && (
            <svg
              className="map-3d-svg map-3d-extrusion-base"
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              aria-hidden="true"
            >
              <g className="extrusion-shapes">
                {mapData.map(({ town, path }) => (
                  <path key={`ext-${town.slug}`} d={path} className="extrusion-path" />
                ))}
              </g>
            </svg>
          )}

          {/* Top Surface Interactive Vector Layer */}
          <svg
            className="map-3d-svg map-3d-surface"
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            role="img"
            aria-label="3D Interactive Map of La Union Municipalities"
          >
            <defs>
              <linearGradient id="grad-active-town" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="grad-d1-town" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.08" />
              </linearGradient>
              <linearGradient id="grad-d2-town" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#059669" stopOpacity="0.08" />
              </linearGradient>
              <pattern id="hospital-dot-pattern" width="8" height="8" patternUnits="userSpaceOnUse">
                <rect width="8" height="8" fill="#f8fcff" />
                <circle cx="2" cy="2" r="1.65" fill="#20aee9" />
              </pattern>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Grid Lines Context */}
            <g className="map-grid-mesh" aria-hidden="true">
              {[120, 240, 360, 480, 600, 720, 840].map((y) => (
                <line key={`grid-h-${y}`} x1="0" y1={y} x2={SVG_WIDTH} y2={y} />
              ))}
              {[80, 160, 240, 320, 400].map((x) => (
                <line key={`grid-v-${x}`} x1={x} y1="0" x2={x} y2={SVG_HEIGHT} />
              ))}
            </g>

            {/* Municipal Polygons */}
            <g className="map-polygon-group">
              {mapData.map(({ town, path }) => {
                const isHovered = highlightedSlug === town.slug;
                const isSelected = selectedSlug === town.slug;
                const isMatched = isMatchedByFilter(town);
                return (
                  <path
                    key={town.slug}
                    d={path}
                    className={`map-town-polygon ${isHovered ? "active-polygon" : ""} ${isSelected ? "selected-polygon" : ""} ${
                      isMatched ? "matched" : "dimmed"
                    }`}
                    tabIndex={0}
                    role="button"
                    aria-label={`${town.name} municipality`}
                    onPointerEnter={() => handleHover(town.slug)}
                    onPointerLeave={() => handleHover(null)}
                    onFocus={() => handleHover(town.slug)}
                    onBlur={() => handleHover(null)}
                    onClick={() => {
                      if (onSelectTown) onSelectTown(town.slug);
                      else if (onSelect) onSelect(town.slug);
                      else window.location.href = `/map?municipality=${town.slug}`;
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        if (onSelectTown) onSelectTown(town.slug);
                        else if (onSelect) onSelect(town.slug);
                        else window.location.href = `/map?municipality=${town.slug}`;
                      }
                    }}
                  >
                    <title>{town.name}</title>
                  </path>
                );
              })}
            </g>

            {/* Dynamic Municipality Center Labels */}
            <g className="map-label-group" aria-hidden="true">
              {mapData.map(({ town, center }) => {
                const isHovered = highlightedSlug === town.slug;
                const isSelected = selectedSlug === town.slug;
                const isMatched = isMatchedByFilter(town);
                const [cx, cy] = center;
                const labelOffsetY =
                  town.slug === "aringay" ? 14 : town.slug === "san-gabriel" ? 16 : 0;
                const displayName =
                  town.name === "San Fernando City"
                    ? "San Fernando"
                    : town.name === "Santo Tomas"
                    ? "Sto. Tomas"
                    : town.name;

                return (
                  <g
                    key={`lbl-${town.slug}`}
                    transform={`translate(${cx}, ${cy + labelOffsetY})`}
                    className={`map-town-label-wrap ${isHovered ? "label-active" : ""} ${isSelected ? "label-selected" : ""} ${
                      !isMatched ? "label-dimmed" : ""
                    }`}
                  >
                    <circle r={isHovered ? 4.5 : 2.5} className="label-marker-dot" />
                    <text
                      y={town.slug === "aringay" ? 18 : -9}
                      textAnchor="middle"
                      className={`map-town-text ${isHovered ? "active-text" : ""}`}
                    >
                      {displayName}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {cursorTown&&<div className="map-cursor-town-label" style={{left:cursorPosition.x,top:cursorPosition.y}} aria-live="polite">{cursorTown.name}</div>}

      </div>
    </div>
  );
}

export default Province3DMap;
