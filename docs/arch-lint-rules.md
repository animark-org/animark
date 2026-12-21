# Architecture check rules

Static checks on the structure of a diagram. They apply to `architecture`, `c4`, `deployment`, `flowchart` and `component` diagrams, and run in Studio and through the MCP `lint_architecture` tool. Node roles (entry point, service, database, cache, ...) are inferred from ids, labels and icons, so review findings before acting on them.

| Rule | Severity | Reports | Anchored on | Typical fix |
|---|---|---|---|---|
| `ARCH_DIRECT_DB_BYPASS` | error | A client or entry node (user, client, API gateway, load balancer, CDN, ...) connects straight to a database or storage. CDN-to-object-storage origins are allowed. | The line of the connection | Put a service in between for authentication and validation |
| `ARCH_CYCLIC_DEPENDENCY` | error | Services call each other synchronously in a cycle | The first connection of the shortest cycle | Make one call asynchronous or extract the shared part |
| `ARCH_SINGLE_POINT_DATABASE` | warning | Two or more services depend on a database that has no multi-AZ setting, is not a replica, has no connection to another database, and not every calling service also connects to a cache | The line where the database is declared | Add a replica, multi-AZ or a cache |
| `ARCH_UNBOUNDED_FANOUT` | warning | A service calls more than 6 downstream nodes synchronously | The line where the service is declared (not the connections) | Split the service or make non-critical calls asynchronous |
| `ARCH_ORPHAN_INFRA_NODE` | info | A service, database or cache has no connections (probes excepted) | The line where the node is declared | Connect it or remove it |

The fan-out threshold of 6 can only be changed through the `fanoutThreshold` argument (1 to 100) of `lint_architecture`, not in the diagram.

## Suppressing a finding

```text
// arch-lint-disable-next-line ARCH_DIRECT_DB_BYPASS -- legacy reporting job, tracked in OPS-123
```

- `// arch-lint-disable [RULE ...]` on its own line applies to the whole diagram; at the end of a line, to that line.
- `// arch-lint-disable-line [RULE ...]` and `// arch-lint-disable-next-line [RULE ...]` apply to one line.
- With no rule names, all rules are suppressed. Rule names are case-sensitive, separated by spaces or commas. Text after `--` is a free-form reason and is ignored. An unknown rule name is ignored and reported as a notice.
- A suppression matches the **anchored line** of a finding (see the table). For `ARCH_UNBOUNDED_FANOUT`, `ARCH_SINGLE_POINT_DATABASE` and `ARCH_ORPHAN_INFRA_NODE`, put `disable-next-line` above the line that declares the node, not above a connection.
