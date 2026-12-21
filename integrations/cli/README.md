# Animark CLI

`@animark-org/runner` (current release 1.0.1) provides the `animark` command: validate and lint diagrams in CI, render SVG and PNG, and generate diagrams from a codebase. With `--backend cloud` and an `ANIMARK_API_KEY` it uses the Animark cloud, so there is nothing else to run. Requires Node.js 22.17 or newer.

```bash
npx @animark-org/runner --help        # no install
npm install -g @animark-org/runner    # installs the `animark` command

animark validate diagram.animark --backend cloud
animark render diagram.animark -o diagram.svg --backend cloud
```

Cloud PNG output is a fixed-size preview; `--theme light` renders with the Paper light theme.

## Links

- Documentation: [animark.org/docs/integrations/runner](https://www.animark.org/docs/integrations/runner)
- Commands, options and changelog: [animark-org/runner](https://github.com/animark-org/runner)
- Bugs: [open an issue](https://github.com/animark-org/runner/issues)
