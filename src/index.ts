#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "mcp-server-ts",
  version: "0.1.0",
});

server.registerTool(
  "get_time",
  {
    title: "Get current time",
    description:
      "Return the current date and time in the requested IANA timezone (e.g. America/New_York). Defaults to UTC.",
    inputSchema: {
      timezone: z
        .string()
        .optional()
        .describe("IANA timezone name. Defaults to UTC."),
    },
  },
  async ({ timezone }) => {
    const tz = timezone ?? "UTC";
    let iso: string;
    try {
      iso = new Date().toLocaleString("sv-SE", { timeZone: tz, hour12: false });
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: `Unknown timezone: ${tz}` }],
      };
    }
    return {
      content: [
        { type: "text", text: JSON.stringify({ timezone: tz, datetime: iso }) },
      ],
    };
  }
);

server.registerTool(
  "text_stats",
  {
    title: "Text statistics",
    description:
      "Return character count, word count, and line count for an input string.",
    inputSchema: {
      text: z.string().describe("The text to analyze."),
    },
  },
  async ({ text }) => {
    const chars = text.length;
    const words = text.trim().length === 0 ? 0 : text.trim().split(/\s+/).length;
    const lines = text === "" ? 0 : text.split(/\r?\n/).length;
    return {
      content: [
        { type: "text", text: JSON.stringify({ chars, words, lines }) },
      ],
    };
  }
);

server.registerTool(
  "get_weather",
  {
    title: "Get weather for a location and day",
    description:
      "Return the forecast for a location on a given day. Uses Open-Meteo (no API key required). Day defaults to today.",
    inputSchema: {
      location: z
        .string()
        .describe("Place name, e.g. 'San Francisco' or 'Tokyo, Japan'."),
      day: z
        .string()
        .optional()
        .describe("ISO date YYYY-MM-DD. Defaults to today in the location's timezone."),
    },
  },
  async ({ location, day }) => {
    try {
      const geocodeUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
      geocodeUrl.searchParams.set("name", location);
      geocodeUrl.searchParams.set("count", "1");
      geocodeUrl.searchParams.set("format", "json");
      const geocodeRes = await fetch(geocodeUrl);
      if (!geocodeRes.ok) throw new Error(`geocoding failed: ${geocodeRes.status}`);
      const geocode = (await geocodeRes.json()) as {
        results?: { name: string; country?: string; admin1?: string; latitude: number; longitude: number }[];
      };
      const place = geocode.results?.[0];
      if (!place) {
        return {
          isError: true,
          content: [{ type: "text", text: `Location not found: ${location}` }],
        };
      }

      const today = new Date().toISOString().slice(0, 10);
      const date = day ?? today;

      const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
      forecastUrl.searchParams.set("latitude", String(place.latitude));
      forecastUrl.searchParams.set("longitude", String(place.longitude));
      forecastUrl.searchParams.set(
        "daily",
        "temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code"
      );
      forecastUrl.searchParams.set("timezone", "auto");
      forecastUrl.searchParams.set("start_date", date);
      forecastUrl.searchParams.set("end_date", date);
      const forecastRes = await fetch(forecastUrl);
      if (!forecastRes.ok) throw new Error(`forecast failed: ${forecastRes.status}`);
      const forecast = (await forecastRes.json()) as {
        daily?: {
          temperature_2m_max?: number[];
          temperature_2m_min?: number[];
          precipitation_sum?: number[];
          weather_code?: number[];
        };
      };

      const daily = forecast.daily;
      if (!daily || !daily.temperature_2m_max?.length) {
        return {
          isError: true,
          content: [
            { type: "text", text: `No forecast available for ${date} at ${location}` },
          ],
        };
      }

      const fullName = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
      const body = {
        location: fullName,
        latitude: place.latitude,
        longitude: place.longitude,
        date,
        high_c: daily.temperature_2m_max[0],
        low_c: daily.temperature_2m_min?.[0] ?? null,
        precipitation_mm: daily.precipitation_sum?.[0] ?? 0,
        weather_code: daily.weather_code?.[0] ?? null,
      };
      return {
        content: [{ type: "text", text: JSON.stringify(body) }],
      };
    } catch (err) {
      return {
        isError: true,
        content: [
          { type: "text", text: `Weather lookup failed: ${(err as Error).message}` },
        ],
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
