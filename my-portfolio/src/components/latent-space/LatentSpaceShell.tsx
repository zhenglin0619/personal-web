"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LatentSpaceScene from "./LatentSpaceScene";
import type { ClusterId, Palette } from "./types";
import { paletteFromWeather } from "./moodPalette";

const DEFAULT_PALETTE: Palette = {
  primary: "#0070f3",
  secondary: "#00ff41",
  primaryDim: "#0048a8",
  secondaryDim: "#007e2a",
};

type WeatherResponse = {
  weatherCode: number | null;
  temperatureC: number | null;
  time: string | null;
};

type ClusterContent = {
  title: string;
  tagline: string;
  description: string;
};

const clusterContent: Record<ClusterId, ClusterContent> = {
  education: {
    title: "Education",
    tagline: "Probability meets rigor.",
    description: "MVP placeholder for your education highlights.",
  },
  experience: {
    title: "Experience",
    tagline: "Systems + reliability.",
    description: "MVP placeholder for your roles and operational impact.",
  },
  research: {
    title: "Research",
    tagline: "Noise-aware reasoning.",
    description: "MVP placeholder for k-NN, robust classification, and publications.",
  },
  art: {
    title: "Art",
    tagline: "Signal as feeling.",
    description: "MVP placeholder for your music and creative projects.",
  },
};

const clusterNodes: Array<{ id: ClusterId; nodeClassName: string; label: string }> = [
  {
    id: "education",
    nodeClassName: "left-10 top-[58%] -translate-y-1/2",
    label: "Education",
  },
  {
    id: "experience",
    nodeClassName: "right-10 top-[58%] -translate-y-1/2",
    label: "Experience",
  },
  {
    id: "research",
    nodeClassName: "left-16 top-20",
    label: "Research",
  },
  {
    id: "art",
    nodeClassName: "right-16 top-20",
    label: "Art",
  },
];

function hourInNewYorkFromISO(iso: string | null): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;

  const hour = d.toLocaleString("en-US", {
    timeZone: "America/New_York",
    hour: "2-digit",
    hour12: false,
  });
  const parsed = Number.parseInt(hour, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function weatherCodeLabel(code: number | null) {
  if (code === null || !Number.isFinite(code)) return "Unknown";
  if (code === 0 || code === 1 || code === 2) return "Clear";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 57) return "Drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "Rain";
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return "Snow";
  if (code >= 95 && code <= 99) return "Thunder";
  return "Mixed";
}

type CSSVarStyle = CSSProperties & Record<`--${string}`, string>;

export default function LatentSpaceShell() {
  const [activeCluster, setActiveCluster] = useState<ClusterId>("education");
  const [palette, setPalette] = useState<Palette>(DEFAULT_PALETTE);
  const [moodEnabled, setMoodEnabled] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weather, setWeather] = useState<WeatherResponse>({
    weatherCode: null,
    temperatureC: null,
    time: null,
  });
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const cssVars = useMemo(() => {
    return {
      "--accent-blue": palette.primary,
      "--accent-green": palette.secondary,
      "--accent-blue-dim": palette.primaryDim,
      "--accent-green-dim": palette.secondaryDim,
      background: "var(--background)",
    } satisfies CSSVarStyle;
  }, [palette]);

  useEffect(() => {
    if (!moodEnabled) {
      setPalette(DEFAULT_PALETTE);
      setWeatherError(null);
      return;
    }

    let cancelled = false;
    const run = async () => {
      setWeatherLoading(true);
      setWeatherError(null);

      try {
        const res = await fetch("/api/weather", { method: "GET" });
        if (!res.ok) throw new Error(`Weather request failed (${res.status})`);
        const data = (await res.json()) as WeatherResponse;

        if (cancelled) return;
        setWeather(data);

        const hourLocal = hourInNewYorkFromISO(data.time);
        const nextPalette = paletteFromWeather({
          hourLocal: hourLocal ?? 12,
          weatherCode: data.weatherCode,
        });
        setPalette(nextPalette);
      } catch (e) {
        if (cancelled) return;
        setWeatherError(e instanceof Error ? e.message : "Failed to fetch weather");
        // Keep default palette if weather fetch fails.
        setPalette(DEFAULT_PALETTE);
      } finally {
        if (cancelled) return;
        setWeatherLoading(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [moodEnabled]);

  const activeContent = clusterContent[activeCluster];

  return (
    <div className="relative w-screen h-screen overflow-hidden" style={cssVars}>
      <div className="absolute inset-0">
        <LatentSpaceScene activeCluster={activeCluster} palette={palette} />
      </div>

      {/* UI overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Nodes */}
        <div className="absolute inset-0 pointer-events-none">
          {clusterNodes.map((node) => {
            const isActive = node.id === activeCluster;
            const color = isActive
              ? node.id === "education" || node.id === "research"
                ? "var(--accent-blue)"
                : "var(--accent-green)"
              : "rgba(255,255,255,0.75)";
            const borderColor = isActive ? color : "rgba(255,255,255,0.18)";

            return (
              <motion.button
                key={node.id}
                type="button"
                onClick={() => setActiveCluster(node.id)}
                className={`pointer-events-auto absolute ${node.nodeClassName} rounded-full px-4 py-2 backdrop-blur-md border text-sm font-medium tracking-wide`}
                initial={false}
                animate={{
                  scale: isActive ? 1.06 : 1,
                  opacity: 1,
                }}
                style={{
                  color,
                  borderColor,
                  background: isActive ? "rgba(0,0,0,0.38)" : "rgba(0,0,0,0.22)",
                }}
              >
                {node.label}
              </motion.button>
            );
          })}
        </div>

        {/* Mood toggle */}
        <div className="absolute right-8 top-8 pointer-events-auto">
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.12] bg-black/30 backdrop-blur-md px-4 py-3">
            <label className="flex cursor-pointer items-center gap-3 select-none">
              <span className="relative inline-flex h-6 w-11 items-center rounded-full bg-white/[0.14]">
                <span
                  className="inline-block h-4 w-4 rounded-full bg-white transition-transform"
                  style={{
                    transform: moodEnabled ? "translateX(18px)" : "translateX(2px)",
                    background: moodEnabled ? "var(--accent-green)" : "rgba(255,255,255,0.85)",
                  }}
                />
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={moodEnabled}
                  onChange={(e) => setMoodEnabled(e.target.checked)}
                  aria-label="Predict My Mood"
                />
              </span>
              <span className="text-xs font-medium tracking-widest text-white/90">Predict My Mood</span>
            </label>
          </div>

          <div className="mt-2 text-xs text-white/60">
            <AnimatePresence mode="wait">
              {moodEnabled ? (
                <motion.div
                  key="mood-status"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {weatherLoading ? (
                    <span>Fetching Boston Logan weather...</span>
                  ) : weatherError ? (
                    <span>Weather unavailable: {weatherError}</span>
                  ) : (
                    <span>
                      {weatherCodeLabel(weather.weatherCode)} ·{" "}
                      {weather.temperatureC === null ? "?" : `${Math.round(weather.temperatureC)}C`} ·{" "}
                      {hourInNewYorkFromISO(weather.time) === null
                        ? "?"
                        : `${hourInNewYorkFromISO(weather.time)}:00 NY`}
                    </span>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* Content panel */}
        <div className="absolute left-1/2 bottom-10 w-[min(720px,90vw)] -translate-x-1/2 pointer-events-auto">
          <motion.div
            className="rounded-2xl border border-white/[0.12] bg-black/30 backdrop-blur-md px-6 py-5"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex items-baseline justify-between gap-6">
              <div>
                <div
                  className="text-xs uppercase tracking-[0.25em] text-white/60"
                  style={{
                    color:
                      activeCluster === "education" || activeCluster === "research"
                        ? "var(--accent-blue)"
                        : "var(--accent-green)",
                  }}
                >
                  CLUSTER
                </div>
                <h1 className="mt-2 text-2xl font-semibold text-white/95">{activeContent.title}</h1>
                <p className="mt-1 text-sm text-white/65">{activeContent.tagline}</p>
              </div>
              <div className="hidden sm:block">
                <div className="text-xs text-white/55">
                  Drag your mouse · Click nodes
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={activeCluster}
                className="mt-4 text-sm leading-relaxed text-white/75"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
              >
                {activeContent.description}
              </motion.p>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

