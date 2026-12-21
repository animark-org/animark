# Animark Embed SDK

`@animark-org/embed` (current release 1.2.0, MIT license) shows a diagram inside your own page or documentation: a `<animark-diagram>` web component, React and Vue 3 components, and remark / markdown-it plugins for `animark` code blocks. The diagram is a sandboxed, lazy-loaded frame of Animark's `/embed` page.

```bash
npm install @animark-org/embed
```

## Options and behaviour

- `locale` (`en` or `zh-CN`): language of the diagram. It is the `locale` attribute of `<animark-diagram>`, a prop of the React and Vue components, and an option of the remark plugin. It is not sent when unset, and frames from older hosted `/embed` pages ignore it.
- **Behaviour change in 1.2.0:** when `baseUrl` has the same origin as the host page, the embed refuses to load. No frame is created, `onError` is called with `code: "same-origin"` and the explanation is shown in place. Self-hosted setups on the same origin must serve Animark from another host or port.

## Links

- Documentation: [animark.org/docs/integrations/embed](https://www.animark.org/docs/integrations/embed)
- Usage, options and changelog: [animark-org/embed](https://github.com/animark-org/embed)
- Bugs: [open an issue](https://github.com/animark-org/embed/issues)
