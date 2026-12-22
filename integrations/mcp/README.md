# Animark MCP Server

[`@animark-org/mcp`](https://www.npmjs.com/package/@animark-org/mcp) lets Claude Desktop, Claude Code, Cursor, Windsurf and other MCP clients draw, validate, lint, render and save Animark diagrams. Requires Node.js 20 or newer.

Diagram text is sent to the Animark service for parsing and rendering. `render_diagram` takes optional `theme`, `colorMode` and `locale` arguments. `validate_dsl` supports `style` and returns style warnings (for example literal colors or font sizes that are too small).

## Install

```bash
npx -y @animark-org/mcp@latest init
```

This writes `.mcp.json` and `.cursor/mcp.json` in the current project. Restart the client afterwards.

## Limits and API token

Requests are rate limited, per IP address without an API key and per account with one (see the [quota table](https://www.animark.org/docs/integrations/mcp-server#hosted-endpoint-quota-requests-per-minute)). Create a token from the avatar menu at the top right: **API Token** (Chinese interface: **API 令牌**), or open [/settings/tokens](https://www.animark.org/settings/tokens) directly. Pass it as `ANIMARK_API_KEY` in your environment and never commit it. It is also needed for `sync_to_cloud` and `list_workspaces`.

## Agent Skill

The package also ships an Agent Skill that teaches coding agents how to write and check Animark diagrams: `npx skills add animark-org/mcp-server`.

## Links

- Documentation: [animark.org/docs/integrations/mcp-server](https://www.animark.org/docs/integrations/mcp-server)
- Repository, tool list and changelog: [animark-org/mcp-server](https://github.com/animark-org/mcp-server)
- MCP bugs and client setup: [open an issue](https://github.com/animark-org/mcp-server/issues/new/choose)
- [Architecture check rules](../../docs/arch-lint-rules.md) used by `lint_architecture`
