# Animark CLI

`@animark-org/runner` provides the `animark` command: validate and lint diagrams in CI, render SVG and PNG, and generate diagrams from a codebase. `--backend cloud` (recommended) uses the Animark cloud, so no local image is needed; an `ANIMARK_API_KEY` is optional and gives you your own quota. The image for local or private rendering needs access: contact ops@animark.org. Requires Node.js 22.17 or newer.

```bash
npm install -g @animark-org/runner    # installs the `animark` command (1.1.0 or newer)

animark validate diagram.animark --backend cloud
animark render diagram.animark -o diagram.svg --backend cloud
```

Cloud PNG output is a fixed-size preview; `--theme light` renders with the Paper light theme.

## Links

- Documentation: [animark.org/docs/integrations/runner](https://www.animark.org/docs/integrations/runner)
- Commands, options and changelog: [animark-org/runner](https://github.com/animark-org/runner)
- Bugs: [open an issue](https://github.com/animark-org/runner/issues)
