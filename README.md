# mcp-server-ts

A minimal Model Context Protocol (MCP) server written in TypeScript. Exposes four tools over stdio:

- `get_time(timezone?: string)` — current date and time in the given IANA timezone (defaults to UTC)
- `text_stats(text: string)` — character / word / line counts for an input string
- `get_weather(location: string, day?: string)` — forecast for a location on a day. Uses [Open-Meteo](https://open-meteo.com) (no API key required).
- `get_movies_in_theaters(region?: string, rating?: string, limit?: number)` — movies currently in theaters in a country, optionally filtered by MPAA rating. Uses [TMDB](https://themoviedb.org) (requires free API key in `TMDB_API_KEY` env var).

Built on the official `@modelcontextprotocol/sdk`.

## Run locally

```bash
npm install
npm run build
npm start
```

The server speaks the MCP protocol over stdin/stdout. To use it with Claude Code, Claude Desktop, or any MCP client, point the client at the built entry:

```json
{
  "mcpServers": {
    "ts-tools": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server-ts/dist/index.js"]
    }
  }
}
```

## Develop

```bash
npm run dev   # tsc --watch
```

## Companion repos

Same two tools, different languages:

- [mcp-server-python](https://github.com/dsmithco/mcp-server-python)
- [mcp-server-go](https://github.com/dsmithco/mcp-server-go)
- [mcp-server-rust](https://github.com/dsmithco/mcp-server-rust)

## License

MIT
