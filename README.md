# mcp-server-ts

A minimal Model Context Protocol (MCP) server written in TypeScript. Exposes two tools over stdio:

- `get_time(timezone?: string)` — current date and time in the given IANA timezone (defaults to UTC)
- `text_stats(text: string)` — character / word / line counts for an input string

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
