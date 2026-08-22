"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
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
  category,
  barangays = [],
}: {
  lat: number;
  lng: number;
  places: MapPlace[];
  municipality: string;
  category: string;
  barangays?: string[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const barangayDataRef = useRef<BarangayCollection | null>(null);
  const selectedFeatureRef = useRef<BarangayFeature | null>(null);
  const pendingSelectionRef = useRef<string | null>(null);

  const [barangayStatus, setBarangayStatus] = useState<"loading" | "ready" | "empty">("loading");
  const [barangayNames, setBarangayNames] = useState<string[]>([]);
  const [selectedBarangay, setSelectedBarangay] = useState<string | null>(null);
  const [is3DView, setIs3DView] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  const boundary = useMemo(() => {
    return (
      (boundaries.features as unknown as BoundaryFeature[]).find(
        (item) => normalize(item.properties?.city_name || "") === normalize(municipality)
      ) || null
    );
  }, [municipality]);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!containerRef.current || !boundary) return;

    markersRef.current.forEach((m) => m.remove());
    mapRef.current?.remove();
    setBarangayStatus("loading");
    setBarangayNames([]);
    setSelectedBarangay(null);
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
      style: createStreetMapStyle(),
      center: [lng, lat],
      zoom: 10.5,
      pitch: is3DView ? 42 : 0,
      bearing: is3DView ? -12 : 0,
      maxPitch: 60,
      maxBounds: padBounds(bounds, 0.35),
      canvasContextAttributes: { antialias: true },
    });
    mapRef.current = map;

    // MapLibre otherwise forwards transient tile/network failures to the browser
    // console. The municipal boundary and directory remain usable without a tile.
    map.on("error", () => {});

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "bottom-right");
    map.addControl(new maplibregl.FullscreenControl(), "bottom-right");

    const draw = () => drawMunicipalityMask(map, boundary, svgRef.current, selectedFeatureRef.current);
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
          focusBarangay(map, boundary, svgRef.current, feature);
        }
      }
    });

    map.once("style.load", () => {
      map.fitBounds(bounds, {
        padding: { top: 60, right: 60, bottom: 60, left: 60 },
        maxZoom: 12,
        duration: 500,
      });
      renderMarkers(map, places, category, markersRef);
      draw();
      installBarangayLayers(map, barangayDataRef.current || initial);
      if (selectedFeatureRef.current) {
        focusBarangay(map, boundary, svgRef.current, selectedFeatureRef.current);
      }
    });

    map.on("move", draw);
    map.on("resize", draw);

    return () => {
      markersRef.current.forEach((m) => m.remove());
      map.remove();
      mapRef.current = null;
    };
  }, [boundary, lat, lng, municipality, is3DView]);

  useEffect(() => {
    const map = mapRef.current;
    if (map?.loaded()) renderMarkers(map, places, category, markersRef);
  }, [places, category]);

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
    focusBarangay(map, boundary, svgRef.current, feature);
  };

  const allBarangays = [...new Set([...barangays, ...barangayNames])].sort((a, b) => a.localeCompare(b));

  return (
    <div className="municipality-map-explorer-modern">
      {/* Map Header Toolbar */}
      <div className="map-toolbar-strip">
        <div className="map-toolbar-title">
          <HugeiconsIcon icon={Layers01Icon} className="map-icon" />
          <span>{municipality} Geographic GIS Boundary</span>
        </div>
        <div className="map-toolbar-controls">
          <button
            type="button"
            className={`btn-toggle-3d ${is3DView ? "active" : ""}`}
            onClick={toggle3DMode}
          >
            {is3DView ? "3D Relief View Active" : "Switch to 3D View"}
          </button>
        </div>
      </div>

      <div className="modern-map-shell light-municipal-map">
        <div ref={containerRef} className="modern-map-canvas" />
        <svg ref={svgRef} className="municipality-svg" aria-hidden="true" />
        {!boundary && <div className="boundary-loading error">Municipality polygon was not found.</div>}
      </div>

      {/* Fixed Clean Barangays Directory with Circular Number Badges */}
      <section className="barangay-directory-card-clean" aria-label={`${municipality} barangays`}>
        <header className="barangay-header-clean">
          <div>
            <span className="barangay-badge-tag">Community Index</span>
            <h3 className="barangay-town-title">All Barangays of {municipality}</h3>
            {(!hydrated || barangayStatus === "loading") && <em>Loading verified GIS boundaries…</em>}
            {barangayStatus === "empty" && <em>Standard barangay listing</em>}
          </div>
          <span className="barangay-total-count-pill">{allBarangays.length} Barangays</span>
        </header>

        {allBarangays.length ? (
          <div className="barangays-clean-grid">
            {allBarangays.map((name, index) => (
              <button
                type="button"
                className={`barangay-clean-item ${selectedBarangay === name ? "active" : ""}`}
                onClick={() => selectBarangay(name)}
                key={name}
              >
                <span className="brgy-circle-badge">{String(index + 1).padStart(2, "0")}</span>
                <span className="brgy-label-text">{name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="barangay-empty">Loading verified barangay directory…</p>
        )}
      </section>
    </div>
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

function installBarangayLayers(map: MapLibreMap, data: BarangayCollection) {
  map.addSource("barangays", { type: "geojson", data: data as any });
  map.addSource("selected-barangay-area", { type: "geojson", data: { type: "FeatureCollection", features: [] } as any });
  map.addSource("selected-barangay-label", { type: "geojson", data: { type: "FeatureCollection", features: [] } as any });

  map.addLayer({
    id: "road-network",
    type: "line",
    source: "barangays",
    filter: ["==", ["get", "kind"], "road"],
    paint: {
      "line-color": "#0ea5e9",
      "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1.2, 13, 3.5],
      "line-opacity": 0.8,
    },
  });

  map.addLayer({
    id: "barangay-fills",
    type: "fill",
    source: "barangays",
    filter: ["==", ["get", "kind"], "barangay"],
    paint: { "fill-color": "#b5122b", "fill-opacity": 0.05 },
  });

  map.addLayer({
    id: "barangay-lines",
    type: "line",
    source: "barangays",
    filter: ["==", ["get", "kind"], "barangay"],
    paint: { "line-color": "#0ea5e9", "line-width": 1.5, "line-opacity": 0.6, "line-dasharray": [2, 2] },
  });

  map.addLayer({
    id: "barangay-selected",
    type: "fill",
    source: "selected-barangay-area",
    paint: { "fill-color": "#b5122b", "fill-opacity": 0.5 },
  });

  map.addLayer({
    id: "barangay-selected-outline",
    type: "line",
    source: "selected-barangay-area",
    paint: { "line-color": "#0284c7", "line-width": 3.5, "line-opacity": 1 },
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
      "text-color": "#0369a1",
      "text-halo-color": "#ffffff",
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
  feature: BarangayFeature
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
  drawMunicipalityMask(map, boundary, svg, feature);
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

function renderMarkers(
  map: MapLibreMap,
  places: MapPlace[],
  category: string,
  ref: React.MutableRefObject<Marker[]>
) {
  ref.current.forEach((m) => m.remove());
  ref.current = places
    .filter((p) => typeof p.lat === "number" && typeof p.lng === "number")
    .map((place, index) => {
      const el = document.createElement("button");
      el.className = "elyu-map-marker";
      el.innerHTML = `<span>${index + 1}</span><b>${escapeHtml(place.name)}</b>`;
      const popup = new maplibregl.Popup({ offset: 18, closeButton: false, maxWidth: "260px" }).setHTML(
        `<div class="elyu-map-popup"><small>${escapeHtml(category)}</small><strong>${escapeHtml(
          place.name
        )}</strong><p>${escapeHtml(place.address)}</p><a href="${place.mapsUrl}" target="_blank" rel="noreferrer">View location →</a></div>`
      );
      return new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([place.lng!, place.lat!])
        .setPopup(popup)
        .addTo(map);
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

function createStreetMapStyle(): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      openstreetmap: {
        type: "raster",
        tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
        maxzoom: 19,
      },
    },
    layers: [
      { id: "map-background", type: "background", paint: { "background-color": "#f8fafc" } },
      { id: "openstreetmap", type: "raster", source: "openstreetmap", minzoom: 0, maxzoom: 20, paint: { "raster-opacity": 0.95, "raster-fade-duration": 0 } },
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
  selected: BarangayFeature | null = null
) {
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
    svg.innerHTML = `<path d="${municipal}" fill="none" stroke="#b5122b" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    return;
  }
  const coordinates: number[][] = [];
  collectCoordinates(selected.geometry.coordinates, coordinates);
  const north = coordinates.reduce((highest, coordinate) => (coordinate[1] > highest[1] ? coordinate : highest), coordinates[0]);
  const label = map.project(north as [number, number]);
  svg.innerHTML = `<path d="${selection}" fill="#b5122b" fill-opacity=".45" stroke="#850e21" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><text x="${label.x.toFixed(
    1
  )}" y="${Math.max(22, label.y - 12).toFixed(1)}" text-anchor="middle" fill="#850e21" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="800">${escapeHtml(
    selected.properties.name
  )}</text>`;
}

function isPolygon(feature: BarangayFeature) {
  return feature.geometry.type === "Polygon" || feature.geometry.type === "MultiPolygon";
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
