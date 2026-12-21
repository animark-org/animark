# Changelog

Release notes of the Animark packages. Each section links to the package's own changelog, which is the full record.

## Web
- Animark Studio and the documentation are updated continuously at [www.animark.org](https://www.animark.org).

## MCP server (`@animark-org/mcp`)

Full changelog: [animark-org/mcp-server](https://github.com/animark-org/mcp-server/blob/main/CHANGELOG.md)

- **2.4.0** (2026-12-21): `validate_dsl` accepts `style` and returns style warnings (the bridge drops it with a `STYLE_UNSUPPORTED_BY_SERVER` warning on services that do not support it); error hints follow the response `code`; license is MIT.
- **2.3.0** (2026-12-18): `render_diagram` accepts `theme` (`paper`, `paper-dark`, `light`, `dark`), `colorMode` (`semantic`, `literal`) and `locale` (`en`, `zh-CN`).
- **2.2.2** (2026-12-16): `npm run sync-catalog` generates the diagram catalog from animark-web.
- **2.2.1** (2026-12-16): `@pin` warning for diagram types that ignore it; clearer errors for plan limits and rate limits; tokens are redacted from error output.
- **2.2.0**: includes the Agent Skill (`skills/animark`); `@pin` and Chaos Sim guidance updated.
- **2.0.0** (2026-12-13): rebuilt as an open-source bridge that forwards tool calls to the Animark service over HTTPS.
- **1.1.0** (2026-12-12) and **1.0.0** (2026-12-09): first releases on npm.

## Embed SDK (`@animark-org/embed`)

Full changelog: [animark-org/embed](https://github.com/animark-org/embed/blob/main/CHANGELOG.md)

- **1.2.0** (2026-12-21): `locale` option (`en`, `zh-CN`); **behaviour change:** a `baseUrl` with the same origin as the page is refused (`onError` code `same-origin`); license is MIT.
- **1.1.0** (2026-12-16): generated diagram catalog; `onError` callback and in-place error messages.
- **1.0.0** (2026-12-15): web component, React and Vue 3 components, remark and markdown-it plugins.

## GitHub Action (`animark-org/github-action`)

Full changelog: [animark-org/github-action](https://github.com/animark-org/github-action/blob/main/CHANGELOG.md)

- **1.1.0** (2026-12-21): `style` input to run the style rules, `previews`, `locale` and `on_service_error` inputs, `info_count` and `unchecked_count` outputs. `@v1` follows the newest 1.x.
- **1.0.1** (2026-12-16): credentials are redacted in output; clearer messages for plan limits.
- **1.0.0** (2026-12-14): first release.

## CLI (`@animark-org/runner`)

Full changelog: [animark-org/runner](https://github.com/animark-org/runner/blob/main/CHANGELOG.md)

- **1.0.1** (2026-12-16): uniform exit codes, `--json` for `validate` and `lint`, credential masking, clearer plan and rate-limit messages.
- **1.0.0** (2026-12-15): `render`, `validate`, `lint`, `sync` and `mcp` commands; cloud backend with `--backend cloud`.

## VS Code extension (`animark-org.animark-vscode`)

Full changelog: [animark-org/vscode-animark](https://github.com/animark-org/vscode-animark/blob/main/CHANGELOG.md)

- **0.3.0** (2026-12-20, VS Code Marketplace): completion and hover help for `{ }` keys, style diagnostics, one snippet per diagram type, API keys stored in secret storage.
- **0.2.0** (2026-12-16): the extension became a thin client of the Animark service; static SVG preview; **Lint Architecture** command.
- **0.1.0**: first version.
