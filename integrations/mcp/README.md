# Animark MCP Server

[`@animark-org/mcp`](https://www.npmjs.com/package/@animark-org/mcp) lets Claude Desktop, Claude Code, Cursor, Windsurf and other MCP clients draw, validate, lint and save Animark diagrams. Requires Node.js 20 or newer.

## Install

```bash
# interactive
npx @animark-org/mcp init

# or name the client: claude, claude-code, cursor, windsurf, all
npx @animark-org/mcp init --client claude-code --mode npx --with-rules
```

`--with-rules` also gives the assistant Animark's diagram selection rules; `--dry-run` previews the change. Restart the client afterwards.

Manual configuration:

```json
{
  "mcpServers": {
    "animark": {
      "command": "npx",
      "args": ["-y", "@animark-org/mcp"]
    }
  }
}
```

## Tools

| Tool | Purpose | Token |
|---|---|---|
| `list_diagram_types` | All diagram types with a minimal example each | No |
| `validate_dsl` | Parse with the real parser; errors by line | No |
| `lint_architecture` | [Architecture checks](../../docs/arch-lint-rules.md) | No |
| `render_diagram` | SVG, PNG preview (when `sharp` is available) and a Studio link | No |
| `sync_to_cloud` | Save a diagram to your workspace | Yes |
| `list_workspaces` | List workspaces you can write to | Yes |

## Environment variables

| Variable | Default |
|---|---|
| `ANIMARK_API_TOKEN` | none; only for cloud tools |
| `ANIMARK_API_BASE_URL` | `https://www.animark.org` |
| `ANIMARK_STUDIO_URL` | `https://www.animark.org` |
| `ANIMARK_MCP_OUTPUT_DIR` | working directory |

Create a token in Animark under **Settings → API Tokens**. It grants write access to your account: pass it through your environment and never commit it.

## Try it

> Read the order service in this repository and draw its call chain as an AniMark sequence diagram. Validate it, render it to docs/order-flow.svg, and give me the Studio link.
