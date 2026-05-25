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

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
