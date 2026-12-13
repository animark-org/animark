# Animark MCP Server

[`@animark-org/mcp`](https://www.npmjs.com/package/@animark-org/mcp) lets Claude Desktop, Claude Code, Cursor, Windsurf and other MCP clients draw, validate, lint and save Animark diagrams. Requires Node.js 20 or newer.

- Open-source bridge: [animark-org/mcp-server](https://github.com/animark-org/mcp-server)
- MCP bugs and client setup: [open an issue](https://github.com/animark-org/mcp-server/issues/new/choose)

## Install

```bash
# writes .mcp.json and .cursor/mcp.json in the current project
npx @animark-org/mcp@2.0.0 init

# or one client: claude-code, cursor
npx @animark-org/mcp@2.0.0 init --client claude-code
```

`--global` writes your user files instead, `--dry-run` previews the change and `--uninstall` removes it. Restart the client afterwards.

Manual configuration (also for Claude Desktop, Windsurf and Cline):

```json
{
  "mcpServers": {
    "animark": {
      "command": "npx",
      "args": ["-y", "@animark-org/mcp@2.0.0"]
    }
  }
}
```

## Tools

| Tool | Purpose | API key |
|---|---|---|
| `list_diagram_types` | All diagram types with a minimal example each | No |
| `validate_dsl` | Parse DSL; errors by line | No |
| `lint_architecture` | [Architecture checks](../../docs/arch-lint-rules.md) | No |
| `render_diagram` | SVG, PNG preview when available, and a Studio link | No |
| `sync_to_cloud` | Save a diagram to your workspace | Yes |
| `list_workspaces` | List workspaces you can write to | Yes |

The diagram tools run on the Animark service, so your diagram text is sent to it. See the [security notes](https://github.com/animark-org/mcp-server/blob/main/docs/enterprise-security.md).

## Environment variables

| Variable | Default |
|---|---|
| `ANIMARK_API_KEY` | none; only for cloud tools |
| `ANIMARK_API_URL` | `https://www.animark.org/api/mcp` |
| `ANIMARK_MCP_OUTPUT_DIR` | working directory |

Create a token in Animark under **Settings → API Tokens**. It grants write access to your account: pass it through your environment and never commit it.

## Try it

> Read the order service in this repository and draw its call chain as an AniMark sequence diagram. Validate it, render it to docs/order-flow.svg, and give me the Studio link.
