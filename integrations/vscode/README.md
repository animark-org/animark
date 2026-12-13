# Animark for VS Code, Cursor, Windsurf and Antigravity

Version 0.1.0. Requires VS Code API 1.85 or newer.

> **Availability:** the extension is not listed on the VS Code Marketplace or Open VSX yet. Watch this repository for the release.

<!-- ![Live preview](../../assets/vscode-preview.png) -->

## Features

- **Live animated preview** (`Cmd+K V` / `Ctrl+K V`) for all 40 diagram types in `.animark` and `.amk` files.
- **Two-way highlighting**: moving the cursor highlights the element on the canvas; clicking the canvas jumps to its source line.
- **Markdown**: a preview CodeLens above every `animark` code block.
- **Diagnostics**: parse errors and topology warnings in the editor and Problems panel.
- **Syntax highlighting and snippets**, such as `amk-arch`, `amk-tracing`, `amk-sankey`.
- **Export** to SVG or PNG, and **Open in Animark Studio**.
- **Generate diagrams** from selected files or folders. Many generators run offline; semantic ones use your editor's model or an endpoint you configure.

## Settings

| Setting | Default | Description |
|---|---|---|
| `animark.studioUrl` | `https://www.animark.org` | Studio used by *Open in Animark Studio* |
| `animark.outputDirectory` | `docs/diagrams` | Where generated diagrams are saved |
| `animark.ai.endpoint` / `apiKey` / `model` | empty | Fallback model for AI generators |
| `animark.diagnostics.enabled` | `true` | Show errors and warnings in the editor |
