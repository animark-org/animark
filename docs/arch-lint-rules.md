# Architecture check rules

Static checks on the structure of a diagram. They apply to `architecture`, `c4`, `deployment`, `flowchart` and `component` diagrams, and run in Studio and through the MCP `lint_architecture` tool. Node roles (entry point, service, database, cache, ...) are inferred from the diagram, so review findings before acting on them.

| Rule | Severity | Reports | Typical fix |
|---|---|---|---|
| `ARCH_DIRECT_DB_BYPASS` | error | A client or entry node connects straight to a database or storage. CDN-to-object-storage origins are allowed. | Put a service in between for authentication and validation |
| `ARCH_CYCLIC_DEPENDENCY` | error | Services call each other synchronously in a cycle | Make one call asynchronous or extract the shared part |
| `ARCH_SINGLE_POINT_DATABASE` | warning | Two or more services depend on a database with no multi-AZ, replica or cache in front | Add a replica, multi-AZ or a cache |
| `ARCH_UNBOUNDED_FANOUT` | warning | A service calls more than 6 downstream nodes synchronously | Split the service or make non-critical calls asynchronous |
| `ARCH_ORPHAN_INFRA_NODE` | info | A service, database or cache has no connections (probes excepted) | Connect it or remove it |

## Suppressing a finding

```text
// arch-lint-disable-next-line ARCH_DIRECT_DB_BYPASS
```

- `// arch-lint-disable [RULE ...]` on its own line applies to the whole diagram; at the end of a line, to that line.
- `// arch-lint-disable-line [RULE ...]` and `// arch-lint-disable-next-line [RULE ...]` apply to one line.
- With no rule names, all rules are suppressed. Rule names are case-sensitive.
