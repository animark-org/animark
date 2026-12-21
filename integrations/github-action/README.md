# Animark GitHub Action

Checks the `.animark` files changed in a pull request: it validates them, runs the architecture checks, and comments with a visual diff. Use `@v1` (current release v1.1.0), or pin a commit SHA.

```yaml
- uses: animark-org/github-action@v1
  with:
    files: '**/*.animark'
    fail_on: warning
    style: true
```

`style: true` also runs the style rules. Findings of severity `info` (for example hard-coded colours) never fail the job; errors and warnings do, depending on `fail_on`. Without an API key requests share a per-IP limit; add `api_key: ${{ secrets.ANIMARK_API_KEY }}` for a per-account limit.

## Links

- Documentation: [animark.org/docs/integrations/github-action](https://www.animark.org/docs/integrations/github-action)
- Inputs, outputs and changelog: [animark-org/github-action](https://github.com/animark-org/github-action)
- Bugs: [open an issue](https://github.com/animark-org/github-action/issues)
