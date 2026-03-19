import type { Palette } from "./types";

type WeatherInput = {
  hourLocal: number;
  weatherCode: number | null;
};

const clampHour = (h: number) => {
  if (!Number.isFinite(h)) return 12;
  return Math.max(0, Math.min(23, Math.round(h)));
};

// Open-Meteo WMO weather codes:
// https://open-meteo.com/en/docs#weather_code
export function paletteFromWeather(input: WeatherInput): Palette {
  const hour = clampHour(input.hourLocal);
  const code = input.weatherCode ?? 0;

  const isNight = hour < 6 || hour >= 19;

  // Base day/night accents.
  const day = {
    blue: "#0070f3",
    green: "#00ff41",
    blueDim: "#0048a8",
    greenDim: "#007e2a",
  };
  const night = {
    blue: "#0050b3",
    green: "#00c33d",
    blueDim: "#003277",
    greenDim: "#006225",
  };

  const paletteBase = isNight ? night : day;

  // Rough buckets that feel good for an MVP.
  const isClear = code === 0 || code === 1 || code === 2;
  const isCloudy = code === 3;
  const isFog = code === 45 || code === 48;
  const isDrizzle = code === 51 || code === 53 || code === 55 || code === 56 || code === 57;
  const isRain =
    code === 61 ||
    code === 63 ||
    code === 65 ||
    code === 66 ||
    code === 67 ||
    code === 80 ||
    code === 81 ||
    code === 82;
  const isSnow = code === 71 || code === 73 || code === 75 || code === 77 || code === 85 || code === 86;
  const isThunder = code === 95 || code === 96 || code === 99;

  // Simple "tree" decision: pick which accent dominates.
  if (isThunder) {
    return {
      primary: paletteBase.blue,
      secondary: paletteBase.green,
      primaryDim: paletteBase.blueDim,
      secondaryDim: paletteBase.greenDim,
    };
  }

  if (isSnow) {
    // Snow: blue dominates with slightly muted green.
    return {
      primary: paletteBase.blue,
      secondary: paletteBase.green,
      primaryDim: isNight ? "#3a7fe9" : paletteBase.blueDim,
      secondaryDim: isNight ? "#1f7a35" : paletteBase.greenDim,
    };
  }

  if (isRain || isDrizzle) {
    // Rain/drizzle: green dominates, but keep blue as the "matrix" driver.
    return {
      primary: paletteBase.green,
      secondary: paletteBase.blue,
      primaryDim: paletteBase.greenDim,
      secondaryDim: paletteBase.blueDim,
    };
  }

  if (isFog) {
    // Fog: swap dominance subtly to keep things readable.
    return {
      primary: paletteBase.green,
      secondary: paletteBase.blue,
      primaryDim: paletteBase.greenDim,
      secondaryDim: paletteBase.blueDim,
    };
  }

  if (isCloudy) {
    // Overcast: both accents, slightly less contrast.
    return {
      primary: paletteBase.blue,
      secondary: paletteBase.green,
      primaryDim: paletteBase.blueDim,
      secondaryDim: paletteBase.greenDim,
    };
  }

  // Default: clear sky (or unknown) keeps the intended theme.
  if (isClear) {
    return {
      primary: paletteBase.blue,
      secondary: paletteBase.green,
      primaryDim: paletteBase.blueDim,
      secondaryDim: paletteBase.greenDim,
    };
  }

  return {
    primary: paletteBase.blue,
    secondary: paletteBase.green,
    primaryDim: paletteBase.blueDim,
    secondaryDim: paletteBase.greenDim,
  };
}

