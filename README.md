# Animark

**English** · [简体中文](README.zh-CN.md)

Diagrams as code, brought to life with animation.

[![npm](https://img.shields.io/npm/v/@animark-org/mcp?label=%40animark-org%2Fmcp)](https://www.npmjs.com/package/@animark-org/mcp)

**[Open Studio](https://www.animark.org/studio)** · [Documentation](https://www.animark.org/docs) · [Report an issue](https://github.com/animark-org/animark/issues/new/choose) · [Discussions](https://github.com/animark-org/animark/discussions) · [X @animark_org](https://x.com/animark_org)

![Animated multi-AZ cloud architecture diagram](https://raw.githubusercontent.com/animark-org/animark/main/assets/readme/hero.gif)

> This repository is the public home for Animark documentation, examples and issue tracking. It does not contain the source code of the hosted service.

## Features

- **40 built-in diagram types**: architecture, C4, sequence, flowchart, state, ER, gantt, fishbone, data lineage, blast radius, tracing, Wardley and more.
- **Automatic layout**: you describe nodes and connections, Animark places and routes them. Pin nodes with `@pin` when you want a fixed position.
- **Readable type.** At 100% zoom, node and description text is at least 12 px; edge labels and subtitles are 11 px and badges are 10 px. Diagrams are scaled to fit the canvas, and the on-screen size of the smallest text is kept at 8 px or more. The style check `min-font-size` rejects an explicit `fontSize` below 10 px.
- **Architecture checks**: five static [`ARCH_*` rules](docs/arch-lint-rules.md) flag database bypasses, dependency cycles and similar risks.
- **AI collaboration over MCP**: [`@animark-org/mcp`](integrations/mcp/README.md) runs with `npx`, with no configuration needed to draw, validate and lint (`validate_dsl` supports `style`, which returns style warnings). Requests are rate limited, per IP address without an API key and per account with one: see the [quota table](https://www.animark.org/docs/integrations/mcp-server#hosted-endpoint-quota-requests-per-minute).
- **VS Code extension**: live side preview, diagnostics while you type, and SVG / PNG export. [Get it from the Marketplace](https://marketplace.visualstudio.com/items?itemName=animark-org.animark-vscode).

## What it looks like

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/animark-org/animark/main/assets/readme/hero-dark.png">
  <img alt="The same architecture diagram as a still image" src="https://raw.githubusercontent.com/animark-org/animark/main/assets/readme/hero-light.png">
</picture>

A still of the diagram above, in Paper light or dark to match your system. Source: [hero.animark](assets/readme/hero.animark).

![Animark Studio](https://raw.githubusercontent.com/animark-org/animark/main/assets/studio-overview.png)

## Quick start

Paste this into [Studio](https://www.animark.org/studio). It is the built-in sequence example, also available as [examples/workflows/sequence.animark](examples/workflows/sequence.animark):

<!-- example:sequence:start -->
```animark
sequence
title Distributed Order Creation & Payment Sequence
description Synchronous and asynchronous interactions across the API gateway, order service and inventory service
version 3.0.0

actor User : Consumer
actor Gateway : API Gateway
actor OrderSvc : Order Service { current: true }
actor InvSvc : Inventory Service { shape: database, critical: true }

note sc1 : Scenario - Consumer starts checkout { targets: [User, OrderSvc] }

User -> Gateway : POST /checkout
Gateway -> OrderSvc : Forward with UID
OrderSvc -> InvSvc : gRPC: ReserveStock
InvSvc --> OrderSvc : Stock Reserved { current: true }

OrderSvc --> Gateway : Return Pay Token
Gateway --> User : Show Checkout

walkthrough {
  step "1. Checkout Request" : focus(User, Gateway, OrderSvc) { description: "The gateway authenticates the buyer and forwards the order to the order service." }
  step "2. Stock Reservation" : focus(OrderSvc, InvSvc) { description: "The order service reserves stock over gRPC before taking payment." }
  step "3. Pay Token" : focus(OrderSvc, Gateway, User) { description: "The order service returns a payment token and the gateway shows the checkout page." }
}
```
<!-- example:sequence:end -->

More ready-made diagrams are in [examples/](examples/README.md) and in the [template gallery](https://www.animark.org/templates).

## Use with Claude Code or Cursor

Claude Code (`.mcp.json` in your project) or Cursor (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "animark": {
      "command": "npx",
      "args": ["-y", "@animark-org/mcp@latest"]
    }
  }
}
```

Or let the installer write both files in your project: `npx @animark-org/mcp@latest init`. Requires Node.js 20 or newer.

The open-source MCP bridge lives in [animark-org/mcp-server](https://github.com/animark-org/mcp-server). Report MCP and client setup problems in its [issue tracker](https://github.com/animark-org/mcp-server/issues/new/choose).

## Integrations

| Integration | What it does | Install | Repository |
|---|---|---|---|
| **MCP server** | Lets AI assistants draw, validate, lint and render diagrams | `npx -y @animark-org/mcp@latest init` | [animark-org/mcp-server](https://github.com/animark-org/mcp-server) |
| **VS Code extension** | Live preview, diagnostics and export for `.animark` files | `code --install-extension animark-org.animark-vscode` | [animark-org/vscode-animark](https://github.com/animark-org/vscode-animark) |
| **GitHub Action** | Checks diagrams in pull requests and comments with a visual diff | `uses: animark-org/github-action@v1` | [animark-org/github-action](https://github.com/animark-org/github-action) |
| **CLI** | Validates and lints in CI, renders SVG and PNG, and can use the Animark cloud (`--backend cloud`) | `npm install -g @animark-org/runner` | [animark-org/runner](https://github.com/animark-org/runner) |
| **Embed SDK** | Puts a diagram in your own page or docs as a web component, React / Vue component or markdown plugin | `npm install @animark-org/embed` | [animark-org/embed](https://github.com/animark-org/embed) |
| **Agent Skill** | Teaches coding agents how to write and check Animark diagrams | `npx skills add animark-org/mcp-server` | [animark-org/mcp-server](https://github.com/animark-org/mcp-server) |

Short pages with links: [integrations/](integrations/mcp/README.md).

## In this repository

| Path | Contents |
|---|---|
| [docs/quickstart.md](docs/quickstart.md) | Getting started |
| [docs/arch-lint-rules.md](docs/arch-lint-rules.md) | Architecture check rules |
| [examples/](examples/README.md) | Ready-to-use `.animark` files with previews |
| [integrations/](integrations/mcp/README.md) | Where to install each integration |
| [ROADMAP.md](ROADMAP.md) · [CHANGELOG.md](CHANGELOG.md) | Plans and releases |

## Security and license

Report vulnerabilities privately, see [SECURITY.md](SECURITY.md). Examples and documentation are licensed under [CC BY 4.0](LICENSE).
