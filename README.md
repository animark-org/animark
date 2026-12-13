# Animark

**English** · [简体中文](README.zh-CN.md)

Diagrams as code, brought to life with animation.

[![npm](https://img.shields.io/npm/v/@animark-org/mcp?label=%40animark-org%2Fmcp)](https://www.npmjs.com/package/@animark-org/mcp)

**[Open Studio](https://www.animark.org/studio)** · [Report an issue](https://github.com/animark-org/animark/issues/new/choose) · [Discussions](https://github.com/animark-org/animark/discussions)

![Animark Studio](assets/studio-overview.png)

> This repository is the public home for Animark documentation, examples and issue tracking. It does not contain the source code of the hosted service.

## Features

- **40 built-in diagram types**: architecture, C4, sequence, flowchart, state, ER, gantt, fishbone, data lineage, blast radius, tracing, Wardley and more.
- **Deterministic two-phase layout**: nodes are placed first, then edges are routed, so the same text produces the same picture.
- **Readable type scale**: one shared `TypeScale` for all diagrams, with no body or label text below 12 px at full detail.
- **Architecture checks**: five static [`ARCH_*` rules](docs/arch-lint-rules.md) flag database bypasses, dependency cycles and similar risks.
- **AI collaboration over MCP**: [`@animark-org/mcp`](integrations/mcp/README.md) runs with `npx`, with no configuration needed to draw, validate and lint.
- **VS Code extension**: live preview with [two-way highlighting](integrations/vscode/README.md) between code and canvas.

## Quick start

Paste this into [Studio](https://www.animark.org/studio):

```animark
flowchart
title Order checkout

node submit : Submit order { shape: pill }
node stock : In stock? { shape: diamond }
node pay : Charge payment { current: true }
node sold_out : Show sold-out notice

submit -> stock
stock -> pay : yes { particles: true }
stock -> sold_out : no { style: dotted }
```

## Use with Claude Code or Cursor

Claude Code (`.mcp.json` in your project) or Cursor (`~/.cursor/mcp.json`):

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

Or let the installer write both files in your project: `npx @animark-org/mcp@2.0.0 init`. Requires Node.js 20 or newer.

The open-source MCP bridge lives in [animark-org/mcp-server](https://github.com/animark-org/mcp-server). Report MCP and client setup problems in its [issue tracker](https://github.com/animark-org/mcp-server/issues/new/choose).

## In this repository

| Path | Contents |
|---|---|
| [docs/quickstart.md](docs/quickstart.md) | Getting started |
| [docs/arch-lint-rules.md](docs/arch-lint-rules.md) | Architecture check rules |
| [examples/](examples/README.md) | Ready-to-use `.animark` files |
| [integrations/](integrations/mcp/README.md) | MCP server and VS Code extension |
| [ROADMAP.md](ROADMAP.md) · [CHANGELOG.md](CHANGELOG.md) | Plans and releases |

## Security and license

Report vulnerabilities privately, see [SECURITY.md](SECURITY.md). Examples and documentation are licensed under [CC BY 4.0](LICENSE).
