# Quickstart

## 1. Draw in the browser

Open [Animark Studio](https://www.animark.org/studio), paste the code below and edit it; the canvas follows as you type.

```animark
sequence
title Sign in

actor user : User
actor api : API
actor db : Database { shape: database }

user -> api : POST /login { particles: true }
api -> db : Find account
db --> api : Account
api --> user : Session
```

## 2. Learn the basics

- The first line is the diagram type (`flowchart`, `sequence`, `architecture`, ...).
- `title` and `description` are optional.
- Declare elements, then connect them. Exact keywords depend on the type; see the [examples](../examples/README.md).
- Style with `{ key: value }` blocks, without quotes or trailing commas.
- `current: true` highlights the subject, `critical: true` marks a bottleneck or failure.

## 3. Work with your tools

- AI assistants: [MCP server](../integrations/mcp/README.md)
- Editors: [VS Code extension](../integrations/vscode/README.md)
- Review a design: [architecture checks](arch-lint-rules.md)

Something off? [Open an issue](https://github.com/animark-org/animark/issues/new/choose).
