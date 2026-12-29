"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { Map as MapLibreMap } from "maplibre-gl";
import { HugeiconsIcon } from "@hugeicons/react";
import { Layers01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import boundaries from "@/data/la-union-municipalities-simplified.json";
import "maplibre-gl/dist/maplibre-gl.css";

type MapPlace = {
  id: string;
  name: string;
  address: string;
  lat?: number;
  lng?: number;
  mapsUrl: string;
};

type BoundaryFeature = {
  type: "Feature";
  properties?: { city_name?: string };
  geometry: { type: string; coordinates: unknown };
};

type BarangayFeature = {
  type: "Feature";
  properties: { name: string; kind: "barangay" | "road"; approximate?: boolean };
  geometry: { type: string; coordinates: unknown };
};

type BarangayCollection = {
  type: "FeatureCollection";
  features: BarangayFeature[];
};

export function ModernPlacesMap({
  lat,
  lng,
  places,
  municipality,
  barangays = [],
}: {
  lat: number;
  lng: number;
  places: MapPlace[];
  municipality: string;
  category?: string;
  barangays?: string[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gridSvgRef = useRef<SVGSVGElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const barangayDataRef = useRef<BarangayCollection | null>(null);
  const selectedFeatureRef = useRef<BarangayFeature | null>(null);
  const pendingSelectionRef = useRef<string | null>(null);
  const selectBarangayRef = useRef<(name: string) => void>(() => {});

  const [barangayStatus, setBarangayStatus] = useState<"loading" | "ready" | "empty">("loading");
  const [barangayNames, setBarangayNames] = useState<string[]>([]);
  const [selectedBarangay, setSelectedBarangay] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null);
  const [is3DView, setIs3DView] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [staticData, setStaticData] = useState<BarangayCollection | null>(null);

  // MapLibre GL v4 only needs WebGL1, which covers Safari and older GPUs.
  // When no WebGL context exists at all we render the same boundaries as a
  // static SVG map instead of a blank canvas.
  useEffect(() => {
    try {
      const probe = document.createElement("canvas");
      setWebglOk(
        !!(
          probe.getContext("webgl2") ||
          probe.getContext("experimental-webgl2") ||
          probe.getContext("webgl") ||
          probe.getContext("experimental-webgl")
        )
      );
    } catch {
      setWebglOk(false);
    }
  }, []);

  // Fallback data path: the WebGL effect below never runs, so fetch the same
  // barangay collection for the SVG map and the directory list.
  useEffect(() => {
    if (webglOk !== false) return;
    let dead = false;
    setBarangayStatus("loading");
    fetch(`/api/barangay-boundaries?municipality=${encodeURIComponent(municipality)}`, {
      signal: AbortSignal.timeout(8000),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: BarangayCollection | null) => {
        if (dead || !data) return;
        setStaticData(data);
        barangayDataRef.current = data;
        setBarangayNames([...new Set(data.features.map((feature) => feature.properties.name))].sort());
        setBarangayStatus(data.features.length ? "ready" : "empty");
      })
      .catch(() => {
        if (!dead) setBarangayStatus("empty");
      });
    return () => {
      dead = true;
    };
  }, [webglOk, municipality]);

  useEffect(() => {
    if (!isExpanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsExpanded(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    const timer = window.setTimeout(() => mapRef.current?.resize(), 80);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
      window.setTimeout(() => mapRef.current?.resize(), 0);
    };
  }, [isExpanded]);

  const boundary = useMemo(() => {
    return (
      (boundaries.features as unknown as BoundaryFeature[]).find(
        (item) => normalize(item.properties?.city_name || "") === normalize(municipality)
      ) || null
    );
  }, [municipality]);

  useEffect(() => {
    if (!containerRef.current || !boundary || webglOk !== true) return;

    mapRef.current?.remove();
    setBarangayStatus("loading");
    setBarangayNames([]);
    setSelectedBarangay(null);
    setSelectedPlace(null);
    barangayDataRef.current = null;
    selectedFeatureRef.current = null;
    pendingSelectionRef.current = null;

    const coordinates: number[][] = [];
    collectCoordinates(boundary.geometry.coordinates, coordinates);
    if (!coordinates.length) return;

    const bounds = coordinates.reduce(
      (box, c) => box.extend(c as [number, number]),
      new maplibregl.LngLatBounds(coordinates[0] as [number, number], coordinates[0] as [number, number])
    );

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE_URL,
      center: [lng, lat],
      zoom: 10.5,
      pitch: is3DView ? 42 : 0,
      bearing: is3DView ? -12 : 0,
      maxPitch: 60,
      maxBounds: padBounds(bounds, 0.35),
    });
    mapRef.current = map;

    // MapLibre otherwise forwards transient tile/network failures to the browser
    // console. The municipal boundary and directory remain usable without a tile.
    map.on("error", () => {});

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "bottom-right");
    map.addControl(new maplibregl.FullscreenControl(), "bottom-right");

    const draw = () => {
      drawMunicipalityMask(map, boundary, svgRef.current, selectedFeatureRef.current, false);
      const grid = gridSvgRef.current;
      const canvas = map.getCanvas();
      if (grid && canvas.clientWidth && canvas.clientHeight) {
        grid.setAttribute("viewBox", `0 0 ${canvas.clientWidth} ${canvas.clientHeight}`);
      }
    };
    const initial: BarangayCollection = { type: "FeatureCollection", features: [] };
    barangayDataRef.current = initial;

    loadBarangays(bounds, municipality, setBarangayStatus, (data) => {
      barangayDataRef.current = data;
      const source = map.getSource("barangays") as maplibregl.GeoJSONSource | undefined;
      source?.setData(data as any);
      setBarangayNames([...new Set(data.features.map((feature) => feature.properties.name))].sort());

      const pending = pendingSelectionRef.current;
      if (pending) {
        const feature = findBarangayFeature(data, pending);
        if (feature) {
          pendingSelectionRef.current = null;
          selectedFeatureRef.current = feature;
          focusBarangay(map, boundary, svgRef.current, feature, false);
        }
      }
    });

    map.once("style.load", () => {
      map.fitBounds(bounds, {
        padding: { top: 60, right: 60, bottom: 60, left: 60 },
        maxZoom: 12,
        duration: 500,
      });
      draw();
      installBarangayLayers(map, barangayDataRef.current || initial, false);
      if (selectedFeatureRef.current) {
        focusBarangay(map, boundary, svgRef.current, selectedFeatureRef.current, false);
      }
    });

    map.on("move", draw);
    map.on("resize", draw);

    // Tap/click a barangay polygon to fly to it, same as the directory buttons.
    map.on("click", "barangay-fills", (event) => {
      const name = event.features?.[0]?.properties?.name;
      if (typeof name === "string") selectBarangayRef.current(name);
    });
    map.on("mousemove", "barangay-fills", () => { map.getCanvas().style.cursor = "pointer"; });
    map.on("mouseleave", "barangay-fills", () => { map.getCanvas().style.cursor = ""; });
    draw();

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [boundary, lat, lng, municipality, is3DView, webglOk]);

  const toggle3DMode = () => {
    const map = mapRef.current;
    if (!map) return;
    const next3D = !is3DView;
    setIs3DView(next3D);
    map.easeTo({
      pitch: next3D ? 45 : 0,
      bearing: next3D ? -15 : 0,
      duration: 600,
    });
  };

  const selectBarangay = (name: string) => {
    setSelectedBarangay(name);
    // SVG fallback highlights by name; there is no camera to move.
    if (webglOk === false) return;
    const map = mapRef.current;
    const data = barangayDataRef.current;
    if (!map || !boundary) {
      pendingSelectionRef.current = name;
      return;
    }
    const feature = data ? findBarangayFeature(data, name) : undefined;
    if (!feature) {
      pendingSelectionRef.current = name;
      return;
    }
    pendingSelectionRef.current = null;
    selectedFeatureRef.current = feature;
    focusBarangay(map, boundary, svgRef.current, feature, false);
  };

  const focusPlace = (place: MapPlace) => {
    setSelectedPlace(place.id);
    if (typeof place.lat !== "number" || typeof place.lng !== "number") return;
    // Zoom to the barangay that contains the destination.
    const brgy = findContainingBarangay(barangayDataRef.current, place.lng, place.lat);
    if (brgy) {
      selectBarangay(brgy);
      return;
    }
    mapRef.current?.flyTo({ center: [place.lng, place.lat], zoom: 15, pitch: is3DView ? 42 : 0, duration: 700 });
  };

  selectBarangayRef.current = selectBarangay;

  const allBarangays = [...new Set([...barangays, ...barangayNames])].sort((a, b) => a.localeCompare(b));

  return (
    <div className={`municipality-map-explorer-modern${isExpanded ? " municipality-map-fullscreen" : ""}`}>
      <div className="map-toolbar-strip map-toolbar-compact">
        <div className="map-toolbar-title">
          <HugeiconsIcon icon={Layers01Icon} className="map-icon" />
          <div className="map-toolbar-copy">
            <span>{municipality} Geographic GIS Boundary</span>
            <small>{allBarangays.length} barangays · {places.length} mapped attractions</small>
          </div>
        </div>
        <div className="map-toolbar-controls">
          <button
            type="button"
            className="btn-map-expand btn-map-mini"
            onClick={() => setIsExpanded((expanded) => !expanded)}
            aria-expanded={isExpanded}
          >
            {isExpanded ? "Close full map" : "Open full map"}
          </button>
          <button
            type="button"
            className={`btn-toggle-3d btn-map-mini ${is3DView ? "active" : ""}`}
            onClick={toggle3DMode}
            title={is3DView ? "Switch to flat map view" : "Switch to 3D relief view"}
          >
            {is3DView ? "3D" : "2D"}
          </button>
        </div>
      </div>

      <div className="municipality-map-directory-layout">
        <section className="barangay-directory-card-clean" aria-label={`${municipality} barangays`}>
          <header className="map-directory-panel-header">
            <span>Community index</span>
            <h3>All Barangays</h3>
            <p>{allBarangays.length} barangays in {municipality}</p>
            {barangayStatus === "loading" && <em>Loading verified GIS boundaries…</em>}
          </header>
          {allBarangays.length ? (
            <div className="barangays-clean-grid">
              {allBarangays.map((name) => (
                <button
                  type="button"
                  className={`barangay-clean-item ${selectedBarangay === name ? "active" : ""}`}
                  onClick={() => selectBarangay(name)}
                  key={name}
                >
                  <HugeiconsIcon icon={Location01Icon} className="barangay-button-icon" />
                  <span className="brgy-label-text">{name}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="barangay-empty">Loading verified barangay directory…</p>
          )}
        </section>

        <div className="modern-map-shell light-municipal-map">
          <div ref={containerRef} className="modern-map-canvas" />
          {/* From Uiverse.io by Gautammsharma - https://uiverse.io/Gautammsharma/perfect-insect-42
              MIT License, Copyright (c) Gautammsharma (Gautam Sharma) */}
          <svg ref={gridSvgRef} className="map-grid-backdrop" aria-hidden="true">
            <defs>
              <pattern id="map-grid-lines" width="20" height="30" patternUnits="userSpaceOnUse">
                <path d="M0.5 0V30M0 0.5H20" fill="none" stroke="#e2e8f0" strokeWidth="1" />
              </pattern>
              <radialGradient id="map-grid-fade" cx="0.5" cy="0" r="0.75" gradientUnits="objectBoundingBox">
                <stop offset="0.6" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </radialGradient>
              <mask id="map-grid-mask" maskUnits="objectBoundingBox" x="0" y="0" width="1" height="1">
                <rect x="0" y="0" width="1" height="1" fill="url(#map-grid-fade)" />
              </mask>
            </defs>
            <rect width="100%" height="100%" fill="url(#map-grid-lines)" mask="url(#map-grid-mask)" />
          </svg>
          {webglOk === false ? (
            <StaticBarangayMap
              boundary={boundary}
              data={staticData}
              selectedName={selectedBarangay}
              onSelectBarangay={selectBarangay}
              onDeselect={() => setSelectedBarangay(null)}
            />
          ) : (
            <svg ref={svgRef} className="municipality-svg" aria-hidden="true" />
          )}
          {!boundary && <div className="boundary-loading error">Municipality polygon was not found.</div>}
        </div>

        <aside className="municipality-tourist-directory" aria-label={`${municipality} tourist places`}>
          <header className="map-directory-panel-header">
            <span>Tourist places</span>
            <h3>Explore {municipality}</h3>
            <p>{places.length} mapped destinations</p>
          </header>
          <div className="municipality-tourist-list">
            {places.length ? places.map((place) => (
              <button
                type="button"
                className={selectedPlace === place.id ? "active" : ""}
                aria-pressed={selectedPlace === place.id}
                onClick={() => focusPlace(place)}
                key={place.id}
              >
                <span><strong>{place.name}</strong><small>{place.address}</small></span>
                <HugeiconsIcon icon={Location01Icon} />
              </button>
            )) : <p>No mapped tourist places are currently available.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}

const STATIC_W = 920;
const STATIC_H = 600;
const STATIC_FULL_VIEW = { x: 0, y: 0, w: STATIC_W, h: STATIC_H };

// WebGL-free fallback: draws the same COD-AB barangay boundaries, names and
// destination dots as plain SVG for browsers without any WebGL context.
function StaticBarangayMap({
  boundary,
  data,
  selectedName,
  onSelectBarangay,
  onDeselect,
}: {
  boundary: BoundaryFeature | null;
  data: BarangayCollection | null;
  selectedName: string | null;
  onSelectBarangay: (name: string) => void;
  onDeselect: () => void;
}) {
  const projection = useMemo(() => {
    if (!boundary) return null;
    const coords: number[][] = [];
    collectCoordinates(boundary.geometry.coordinates, coords);
    data?.features.forEach((feature) => {
      if (feature.properties.kind === "barangay" && isPolygon(feature)) {
        collectCoordinates(feature.geometry.coordinates, coords);
      }
    });
    if (!coords.length) return null;
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
    coords.forEach(([lng, lat]) => {
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    });
    const pad = 48;
    const spanLng = Math.max(maxLng - minLng, 1e-6);
    const spanLat = Math.max(maxLat - minLat, 1e-6);
    const scale = Math.min((STATIC_W - pad * 2) / spanLng, (STATIC_H - pad * 2) / spanLat);
    const offX = (STATIC_W - spanLng * scale) / 2;
    const offY = (STATIC_H - spanLat * scale) / 2;
    const project = (coord: number[]): [number, number] => [
      offX + (coord[0] - minLng) * scale,
      STATIC_H - offY - (coord[1] - minLat) * scale,
    ];
    return { project };
  }, [boundary, data]);

  // Animated viewBox: zooms into the selected barangay, eases back to the full
  // municipality when the selection clears.
  const [view, setView] = useState(STATIC_FULL_VIEW);
  const viewRef = useRef(STATIC_FULL_VIEW);
  const viewAnim = useRef(0);

  useEffect(() => {
    window.cancelAnimationFrame(viewAnim.current);
    let target = STATIC_FULL_VIEW;
    if (projection && selectedName && data) {
      const feature = data.features.find(
        (item) =>
          item.properties.kind === "barangay" &&
          isPolygon(item) &&
          normalizeBarangay(item.properties.name) === normalizeBarangay(selectedName)
      );
      if (feature) {
        const coords: number[][] = [];
        collectCoordinates(feature.geometry.coordinates, coords);
        if (coords.length) {
          const pts = coords.map((coord) => projection.project(coord as number[]));
          const xs = pts.map((p) => p[0]);
          const ys = pts.map((p) => p[1]);
          const pad = 36;
          const aspect = STATIC_W / STATIC_H;
          let w = Math.max(...xs) - Math.min(...xs) + pad * 2;
          let h = Math.max(...ys) - Math.min(...ys) + pad * 2;
          if (w / h > aspect) h = w / aspect;
          else w = h * aspect;
          const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
          const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
          let x = cx - w / 2;
          let y = cy - h / 2;
          if (x < 0) x = 0;
          if (y < 0) y = 0;
          if (x + w > STATIC_W) x = STATIC_W - w;
          if (y + h > STATIC_H) y = STATIC_H - h;
          if (w > STATIC_W) { w = STATIC_W; x = 0; }
          if (h > STATIC_H) { h = STATIC_H; y = 0; }
          target = { x, y, w, h };
        }
      }
    }
    const start = { ...viewRef.current };
    const t0 = performance.now();
    const dur = 420;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      const next = {
        x: start.x + (target.x - start.x) * e,
        y: start.y + (target.y - start.y) * e,
        w: start.w + (target.w - start.w) * e,
        h: start.h + (target.h - start.h) * e,
      };
      viewRef.current = next;
      setView(next);
      if (k < 1) viewAnim.current = requestAnimationFrame(step);
    };
    viewAnim.current = requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(viewAnim.current);
  }, [selectedName, data, projection]);

  if (!boundary || !projection) {
    return <div className="boundary-loading">Municipality polygon was not found.</div>;
  }
  const { project } = projection;

  const toPath = (geometry: { coordinates: unknown }) =>
    extractRings(geometry.coordinates)
      .map(
        (ring) =>
          ring
            .map((coord, index) => {
              const [x, y] = project(coord as number[]);
              return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(" ") + " Z"
      )
      .join(" ");

  const barangayFeatures = (data?.features || []).filter(
    (feature) => feature.properties.kind === "barangay" && isPolygon(feature)
  );
  const isSelected = (name: string) =>
    !!selectedName && normalizeBarangay(name) === normalizeBarangay(selectedName);
  // Paint the selected polygon last so its highlight is never covered.
  const ordered = [...barangayFeatures].sort(
    (a, b) => Number(isSelected(a.properties.name)) - Number(isSelected(b.properties.name))
  );

  // Keep labels the same on-screen size at any zoom level.
  const labelSize = 9 * (view.w / STATIC_W);

  const zoomView = (factor: number) => {
    const v = viewRef.current;
    const cx = v.x + v.w / 2;
    const cy = v.y + v.h / 2;
    let w = v.w * factor;
    let h = v.h * factor;
    const minW = 60;
    if (w < minW) {
      const s = minW / w;
      w = minW;
      h *= s;
    }
    if (w > STATIC_W || h > STATIC_H) {
      const s = Math.min(STATIC_W / w, STATIC_H / h, 1);
      w *= s;
      h *= s;
    }
    const x = Math.min(Math.max(cx - w / 2, 0), STATIC_W - w);
    const y = Math.min(Math.max(cy - h / 2, 0), STATIC_H - h);
    const next = { x, y, w, h };
    viewRef.current = next;
    setView(next);
  };

  return (
    <>
    <svg
      className="static-barangay-map"
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      role="img"
      aria-label="Municipality barangay map"
      onClick={(event) => {
        if (event.target === event.currentTarget) onDeselect();
      }}
    >
      {ordered.map((feature, index) => {
        const selected = isSelected(feature.properties.name);
        const ring = extractRings(feature.geometry.coordinates)[0] || [];
        const [lx, ly] = ring.length
          ? project([
              ring.reduce((sum, coord) => sum + (coord as number[])[0], 0) / ring.length,
              ring.reduce((sum, coord) => sum + (coord as number[])[1], 0) / ring.length,
            ])
          : [0, 0];
        return (
          <g
            key={`${feature.properties.name}-${index}`}
            className="static-brgy"
            onClick={() => (selected ? onDeselect() : onSelectBarangay(feature.properties.name))}
          >
            <path
              d={toPath(feature.geometry)}
              className={`static-brgy-fill${selected ? " is-selected" : ""}`}
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={lx}
              y={ly}
              className="static-brgy-label"
              textAnchor="middle"
              fontSize={labelSize}
              vectorEffect="non-scaling-stroke"
            >
              {feature.properties.name}
            </text>
          </g>
        );
      })}
      <path
        d={toPath(boundary.geometry)}
        fill="none"
        stroke="#111"
        strokeWidth="3"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    <div className="static-map-controls">
      <button type="button" onClick={() => zoomView(0.5)} aria-label="Zoom in">+</button>
      <button type="button" onClick={() => zoomView(2)} aria-label="Zoom out">−</button>
    </div>
    </>
  );
}

async function loadBarangays(
  bounds: maplibregl.LngLatBounds,
  municipality: string,
  setStatus: (value: "loading" | "ready" | "empty") => void,
  setData: (data: BarangayCollection) => void
) {
  let data: BarangayCollection = { type: "FeatureCollection", features: [] };
  try {
    const box = [bounds.getSouth(), bounds.getWest(), bounds.getNorth(), bounds.getEast()].join(",");
    const response = await fetch(
      `/api/barangay-boundaries?bbox=${encodeURIComponent(box)}&municipality=${encodeURIComponent(municipality)}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (response.ok) data = (await response.json()) as BarangayCollection;
  } catch {}
  setData(data);
  setStatus(data.features.length ? "ready" : "empty");
}

function installBarangayLayers(map: MapLibreMap, data: BarangayCollection, darkMode = false) {
  const roadColor = darkMode ? "#d4d4d4" : "#64748b";
  const lineColor = darkMode ? "#a3a3a3" : "#1d4ed8";
  const fillColor = darkMode ? "#d4d4d4" : "#2563eb";
  const selectedOutline = darkMode ? "#f5f5f5" : "#111111";
  const labelColor = darkMode ? "#f5f5f5" : "#1e293b";
  const labelHalo = darkMode ? "#0f172a" : "#ffffff";

  map.addSource("barangays", { type: "geojson", data: data as any });
  map.addSource("selected-barangay-area", { type: "geojson", data: { type: "FeatureCollection", features: [] } as any });
  map.addSource("selected-barangay-label", { type: "geojson", data: { type: "FeatureCollection", features: [] } as any });

  map.addLayer({
    id: "road-network",
    type: "line",
    source: "barangays",
    filter: ["==", ["get", "kind"], "road"],
    paint: {
      "line-color": roadColor,
      "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1.2, 13, 3.5],
      "line-opacity": darkMode ? 0.95 : 0.8,
    },
  });

  map.addLayer({
    id: "barangay-fills",
    type: "fill",
    source: "barangays",
    filter: ["==", ["get", "kind"], "barangay"],
    paint: { "fill-color": fillColor, "fill-opacity": darkMode ? 0.12 : 0.05 },
  });

  map.addLayer({
    id: "barangay-lines",
    type: "line",
    source: "barangays",
    filter: ["==", ["get", "kind"], "barangay"],
    paint: {
      "line-color": lineColor,
      "line-width": darkMode ? 1.8 : 1.6,
      "line-opacity": darkMode ? 0.9 : 0.75,
      "line-dasharray": [2, 2],
    },
  });

  map.addLayer({
    id: "barangay-labels",
    type: "symbol",
    source: "barangays",
    filter: ["==", ["get", "kind"], "barangay"],
    minzoom: 10.8,
    layout: {
      "text-field": ["get", "name"],
      "text-font": ["Noto Sans Regular"],
      "text-size": 10.5,
      "text-allow-overlap": false,
      "text-optional": true,
    },
    paint: {
      "text-color": darkMode ? "#d4d4d4" : "#3f3f46",
      "text-halo-color": labelHalo,
      "text-halo-width": 1.6,
    },
  });

  map.addLayer({
    id: "barangay-selected",
    type: "fill",
    source: "selected-barangay-area",
    paint: { "fill-color": fillColor, "fill-opacity": 0 },
  });

  map.addLayer({
    id: "barangay-selected-outline",
    type: "line",
    source: "selected-barangay-area",
    paint: { "line-color": selectedOutline, "line-width": 3.5, "line-opacity": 1 },
  });

  map.addLayer({
    id: "selected-barangay-name",
    type: "symbol",
    source: "selected-barangay-label",
    layout: {
      "text-field": ["get", "name"],
      "text-font": ["Noto Sans Bold"],
      "text-size": 15,
      "text-anchor": "bottom",
      "text-offset": [0, -0.55],
      "text-allow-overlap": true,
      "text-ignore-placement": true,
    },
    paint: {
      "text-color": labelColor,
      "text-halo-color": labelHalo,
      "text-halo-width": 3,
      "text-halo-blur": 0.5,
    },
  });
}

function findBarangayFeature(data: BarangayCollection, name: string) {
  return data.features.find(
    (item) =>
      item.properties.kind === "barangay" &&
      normalizeBarangay(item.properties.name) === normalizeBarangay(name) &&
      isPolygon(item)
  );
}

function focusBarangay(
  map: MapLibreMap,
  boundary: BoundaryFeature,
  svg: SVGSVGElement | null,
  feature: BarangayFeature,
  darkMode = false
) {
  const coordinates: number[][] = [];
  collectCoordinates(feature.geometry.coordinates, coordinates);
  if (!coordinates.length) return;
  const top = coordinates.reduce(
    (highest, coordinate) => (coordinate[1] > highest[1] ? coordinate : highest),
    coordinates[0]
  );
  try {
    (map.getSource("selected-barangay-area") as maplibregl.GeoJSONSource).setData(feature as any);
    (map.getSource("selected-barangay-label") as maplibregl.GeoJSONSource).setData({
      type: "Feature",
      properties: { name: feature.properties.name },
      geometry: { type: "Point", coordinates: top },
    } as any);
  } catch {}
  drawMunicipalityMask(map, boundary, svg, feature, darkMode);
  const selectedBounds = coordinates.reduce(
    (box, coord) => box.extend(coord as [number, number]),
    new maplibregl.LngLatBounds(coordinates[0] as [number, number], coordinates[0] as [number, number])
  );
  map.fitBounds(selectedBounds, {
    padding: { top: 80, right: 60, bottom: 60, left: 60 },
    maxZoom: 14,
    duration: 650,
    essential: true,
  });
}

function collectCoordinates(value: unknown, result: number[][]) {
  if (!Array.isArray(value)) return;
  if (value.length >= 2 && typeof value[0] === "number" && typeof value[1] === "number") {
    result.push([value[0], value[1]]);
    return;
  }
  value.forEach((item) => collectCoordinates(item, result));
}

function normalize(name: string) {
  return name.toLowerCase().replace(/^city of /, "").replace(/ city$/, "").trim();
}

function normalizeBarangay(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

// OpenFreeMap "Liberty" — a free vector basemap served as a MapLibre style.
// Full-color streets, water, parks and place labels; the barangay linework
// and blueprint grid overlay sit on top of it.
const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

function createDarkMapStyle(): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      cartoDark: {
        type: "raster",
        tiles: ["https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: '© <a href="https://carto.com/" target="_blank">CARTO</a> © OpenStreetMap',
        maxzoom: 19,
      },
    },
    layers: [
      { id: "map-background", type: "background", paint: { "background-color": "#0f1419" } },
      {
        id: "cartoDark",
        type: "raster",
        source: "cartoDark",
        minzoom: 0,
        maxzoom: 20,
        paint: { "raster-opacity": 0.92, "raster-fade-duration": 0 },
      },
    ],
  };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]!));
}

function padBounds(bounds: maplibregl.LngLatBounds, padding: number) {
  const west = bounds.getWest(),
    east = bounds.getEast(),
    south = bounds.getSouth(),
    north = bounds.getNorth();
  return new maplibregl.LngLatBounds(
    [west - (east - west) * padding, south - (north - south) * padding],
    [east + (east - west) * padding, north + (north - south) * padding]
  );
}

function drawMunicipalityMask(
  map: MapLibreMap,
  feature: BoundaryFeature,
  svg: SVGSVGElement | null,
  selected: BarangayFeature | null = null,
  darkMode = false
) {
  const boundaryStroke = darkMode ? "#f5f5f5" : "#111111";
  const selectionStroke = darkMode ? "#ffffff" : "#111111";
  const labelFill = darkMode ? "#f8fafc" : "#111111";
  const labelStroke = darkMode ? "#0f172a" : "#fff";
  if (!svg) return;
  const canvas = map.getCanvas(),
    width = canvas.clientWidth,
    height = canvas.clientHeight;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  const project = (coordinates: unknown) =>
    extractRings(coordinates)
      .map(
        (ring) =>
          ring
            .map((coord, index) => {
              const point = map.project(coord as [number, number]);
              return `${index ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`;
            })
            .join(" ") + " Z"
      )
      .join(" ");
  const municipal = project(feature.geometry.coordinates);
  const selection = selected ? project(selected.geometry.coordinates) : "";
  if (!selected) {
    svg.innerHTML = `<path d="${municipal}" fill="none" stroke="${boundaryStroke}" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    return;
  }
  const coordinates: number[][] = [];
  collectCoordinates(selected.geometry.coordinates, coordinates);
  const north = coordinates.reduce((highest, coordinate) => (coordinate[1] > highest[1] ? coordinate : highest), coordinates[0]);
  const label = map.project(north as [number, number]);
  svg.innerHTML = `<defs><pattern id="barangay-dot-pattern" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.8" fill="#1d4ed8" fill-opacity=".5"/></pattern></defs><path d="${selection}" fill="url(#barangay-dot-pattern)" stroke="${selectionStroke}" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><text x="${label.x.toFixed(
    1
  )}" y="${Math.max(22, label.y - 12).toFixed(1)}" text-anchor="middle" fill="${labelFill}" stroke="${labelStroke}" stroke-width="4" paint-order="stroke" stroke-linejoin="round" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="800">${escapeHtml(
    selected.properties.name
  )}</text>`;
}

function isPolygon(feature: BarangayFeature) {
  return feature.geometry.type === "Polygon" || feature.geometry.type === "MultiPolygon";
}

function ringContainsPoint(ring: number[][], lng: number, lat: number) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function polygonContainsPoint(rings: number[][][], lng: number, lat: number) {
  if (!rings.length || !ringContainsPoint(rings[0], lng, lat)) return false;
  return !rings.slice(1).some((hole) => ringContainsPoint(hole, lng, lat));
}

function geometryContainsPoint(geometry: { coordinates: unknown }, lng: number, lat: number) {
  const coords = geometry.coordinates;
  if (!Array.isArray(coords) || !coords.length) return false;
  const first = coords[0] as unknown[];
  const isPolygonCoords =
    Array.isArray(first) && Array.isArray(first[0]) && typeof (first[0] as unknown[])[0] === "number";
  if (isPolygonCoords) {
    // Polygon: [exterior ring, ...holes]
    return polygonContainsPoint(coords as number[][][], lng, lat);
  }
  // MultiPolygon: [ [ [ring...], [hole...] ], ... ]
  return (coords as unknown[][]).some(
    (poly) => Array.isArray(poly) && polygonContainsPoint(poly as number[][][], lng, lat)
  );
}

function findContainingBarangay(data: BarangayCollection | null, lng: number, lat: number) {
  for (const feature of data?.features || []) {
    if (feature.properties.kind !== "barangay" || !isPolygon(feature)) continue;
    if (geometryContainsPoint(feature.geometry, lng, lat)) return feature.properties.name;
  }
  return null;
}

function extractRings(value: unknown): number[][][] {
  const result: number[][][] = [];
  const visit = (item: unknown) => {
    if (!Array.isArray(item) || !item.length) return;
    if (Array.isArray(item[0]) && typeof item[0][0] === "number") {
      result.push(item as number[][]);
      return;
    }
    item.forEach(visit);
  };
  visit(value);
  return result;
}
