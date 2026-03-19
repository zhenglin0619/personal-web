export const runtime = "nodejs";

export async function GET() {
  // Boston Logan (BOS) approximate coordinates.
  const latitude = 42.3656;
  const longitude = -71.0096;

  // Open-Meteo provides weather_code in WMO format.
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("current", "temperature_2m,weather_code");
  url.searchParams.set("timezone", "America/New_York");

  try {
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) {
      return Response.json(
        { error: "Failed to fetch Open-Meteo weather", status: res.status },
        { status: 502 },
      );
    }

    const data = (await res.json()) as {
      current?: { temperature_2m?: number; weather_code?: number; time?: string };
    };

    const current = data.current ?? {};

    return Response.json({
      weatherCode: typeof current.weather_code === "number" ? current.weather_code : null,
      temperatureC: typeof current.temperature_2m === "number" ? current.temperature_2m : null,
      time: typeof current.time === "string" ? current.time : null,
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Unknown weather fetch error" },
      { status: 500 },
    );
  }
}

