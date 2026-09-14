"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cloud, CloudFog, CloudLightning, CloudRain, Loader2, MapPin, Moon, RefreshCw, Sun, Thermometer } from "lucide-react";
import { cn } from "@/lib/utils";

type WeatherType = "clear" | "clouds" | "rain" | "thunderstorm" | "mist" | "unknown";

const weatherType = (code: number): WeatherType => {
  if (code === 0) return "clear";
  if (code <= 3) return "clouds";
  if (code <= 48) return "mist";
  if (code <= 82) return "rain";
  if (code >= 95) return "thunderstorm";
  return "unknown";
};

function AnimatedIcon({ type, isDay }: { type: WeatherType; isDay: boolean }) {
  if (type === "clear") return isDay ? <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 20, ease: "linear" }}><Sun /></motion.span> : <motion.span animate={{ scale: [1,1.05,1] }} transition={{ repeat: Infinity, duration: 2 }}><Moon /></motion.span>;
  if (type === "clouds") return <motion.span animate={{ x: [0,3,0] }} transition={{ repeat: Infinity, duration: 4 }}><Cloud /></motion.span>;
  if (type === "rain") return <motion.span animate={{ y: [0,2,0] }} transition={{ repeat: Infinity, duration: 1.5 }}><CloudRain /></motion.span>;
  if (type === "thunderstorm") return <motion.span animate={{ opacity: [1,.35,1] }} transition={{ repeat: Infinity, duration: 2 }}><CloudLightning /></motion.span>;
  if (type === "mist") return <motion.span animate={{ x: [-3,3,-3] }} transition={{ repeat: Infinity, duration: 8 }}><CloudFog /></motion.span>;
  return <Thermometer />;
}

export function WeatherWidget({ city, latitude, longitude, compact = false, className }: { city: string; latitude: number; longitude: number; compact?: boolean; className?: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch(`/api/weather?lat=${latitude}&lng=${longitude}`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [latitude, longitude]);

  useEffect(() => { load(); }, [load]);

  const current = data?.current;
  const type = weatherType(current?.weather_code ?? -1);
  const hour = new Date().getHours();
  const isDay = hour >= 6 && hour < 18;

  return (
    <section
      className={cn("reference-weather-widget", compact && "compact", className)}
      style={compact ? { display: "block", minWidth: 0, minHeight: 126, overflow: "hidden", border: "1px solid #e4e4df", borderRadius: 14, background: "#fafaf8", boxShadow: "none" } : undefined}
      aria-label={`Current weather in ${city}`}
    >
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div key="loading" className="reference-weather-loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Loader2 /></motion.div>
        ) : current ? (
          <motion.div key="weather" style={compact ? { minHeight: 124, padding: 16, overflow: "hidden" } : undefined} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <header>
              <div className="reference-weather-icon"><AnimatedIcon type={type} isDay={isDay} /></div>
              {!compact && <button type="button" onClick={load} aria-label="Refresh weather"><RefreshCw /></button>}
            </header>
            <strong>{Math.round(current.temperature_2m)}<span>°</span></strong>
            <p><MapPin />{city}</p>
            <time>{new Intl.DateTimeFormat("en-PH", { weekday:"short", month:"short", day:"numeric", hour:"numeric", minute:"2-digit" }).format(new Date())}</time>
          </motion.div>
        ) : (
          <button type="button" className="reference-weather-retry" onClick={load}>Try Again</button>
        )}
      </AnimatePresence>
    </section>
  );
}
