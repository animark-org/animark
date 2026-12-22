# Examples

Open a file, copy its content and paste it into [Animark Studio](https://www.animark.org/studio), or preview it with the [VS Code extension](../integrations/vscode/README.md). More diagrams, with an interactive preview, are in the [template gallery](https://www.animark.org/templates).

| Category | File | Diagram type | Title | Preview |
|---|---|---|---|---|
| Architecture | [architecture.animark](architecture/architecture.animark) | `architecture` | Global E-Commerce Multi-AZ Cloud Architecture | [<img src="../assets/examples/architecture.png" width="180" alt="Global E-Commerce Multi-AZ Cloud Architecture preview">](architecture/architecture.animark) |
| Architecture | [c4.animark](architecture/c4.animark) | `c4` | Cross-Border E-Commerce Platform Container View (C4) | [<img src="../assets/examples/c4.png" width="180" alt="Cross-Border E-Commerce Platform Container View (C4) preview">](architecture/c4.animark) |
| Architecture | [blast-radius.animark](architecture/blast-radius.animark) | `blastRadius` | Payment Gateway Timeout Cascading Blast Radius & Circuit Breaker Topology | [<img src="../assets/examples/blast-radius.png" width="180" alt="Payment Gateway Timeout Cascading Blast Radius & Circuit Breaker Topology preview">](architecture/blast-radius.animark) |
| Workflows | [flowchart.animark](workflows/flowchart.animark) | `flowchart` | High-Concurrency Checkout & Anti-Overselling Pipeline | [<img src="../assets/examples/flowchart.png" width="180" alt="High-Concurrency Checkout & Anti-Overselling Pipeline preview">](workflows/flowchart.animark) |
| Workflows | [sequence.animark](workflows/sequence.animark) | `sequence` | Distributed Order Creation & Payment Sequence | [<img src="../assets/examples/sequence.png" width="180" alt="Distributed Order Creation & Payment Sequence preview">](workflows/sequence.animark) |
| Workflows | [state.animark](workflows/state.animark) | `state` | E-Commerce Order Lifecycle Finite State Machine (FSM) | [<img src="../assets/examples/state.png" width="180" alt="E-Commerce Order Lifecycle Finite State Machine (FSM) preview">](workflows/state.animark) |
| Planning and data | [gantt.animark](planning-and-data/gantt.animark) | `gantt` | E-Commerce Platform V3.0 Engineering Delivery Roadmap | [<img src="../assets/examples/gantt.png" width="180" alt="E-Commerce Platform V3.0 Engineering Delivery Roadmap preview">](planning-and-data/gantt.animark) |
| Planning and data | [fishbone.animark](planning-and-data/fishbone.animark) | `fishbone` | Black Friday Peak Outage Root Cause Analysis (5M1E) | [<img src="../assets/examples/fishbone.png" width="180" alt="Black Friday Peak Outage Root Cause Analysis (5M1E) preview">](planning-and-data/fishbone.animark) |
| Planning and data | [lineage.animark](planning-and-data/lineage.animark) | `lineage` | Lakehouse & Real-time Anti-Fraud Data Lineage | [<img src="../assets/examples/lineage.png" width="180" alt="Lakehouse & Real-time Anti-Fraud Data Lineage preview">](planning-and-data/lineage.animark) |
| Planning and data | [er-model.animark](planning-and-data/er-model.animark) | `er` | Core E-Commerce Transaction Data Model (DDD) | [<img src="../assets/examples/er-model.png" width="180" alt="Core E-Commerce Transaction Data Model (DDD) preview">](planning-and-data/er-model.animark) |

These files are generated from the built-in examples of Animark Studio, so they are exactly what Studio shows. Do not edit them by hand; see "Regenerating" below. All names and figures in these examples are fictional.

## Regenerating

Generated from animark-web commit `a1b8d1ab`.

```bash
node scripts/sync-examples.mjs --write      # regenerate files and this table
node scripts/sync-examples.mjs --check      # fail if they are out of date
node scripts/sync-examples.mjs --validate   # also send each file to validate_dsl with style: true
```

The script reads `../animark-web` (override with `ANIMARK_WEB_DIR`) and needs Node.js 22.18 or newer. Preview images in `assets/examples/` are rendered separately from these files with the `paper` theme and semantic colours.
