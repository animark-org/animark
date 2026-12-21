# 批次 19a：门面仓库核实（ALIGN_AUDIT）

只读核实。没有推送、没有开 PR、没有打 tag、没有改仓库设置、没有连远程数据库。

## 基线与来源约定

| 项 | 值 |
|---|---|
| 本仓库 | `origin/main` = `main` = `9369ffd`（开工前 `git fetch`，两者一致）。分支 `redesign/batch-19a-audit`，worktree `../animark-19a` |
| `web:` | `../animark-web` 的 `origin/main` = `68a1122`（只用 `git show` / `git grep`，没有在里面运行任何命令，没有写文件） |
| `mcp@2.3.0:` | 从 npm 取回的已发布包 `@animark-org/mcp@2.3.0`，解到临时目录阅读（`dist/*.js`、`CHANGELOG.md`、`README.md`） |
| `runner:` `action:` `vscode:` `embed:` | 兄弟仓库的 `origin/main`：`2ebb6dc` / `906f63a` / `29c1e99` / `81e74c4` |
| 引用格式 | `仓库:路径:行号`；本仓库的路径不带前缀 |

接触面说明：

- 在 `../mcp-server`、`../runner`、`../vscode-animark`、`../github-action`、`../embed` 里各执行了一次 `git fetch`（只更新远程跟踪引用和 tag，不动工作区）。`../animark-web` 只 fetch 了一次，按要求。
- 对公开端点 `https://www.animark.org/api/mcp` 只调用了 `validate_dsl`（`style: true`）：第 3 条 10 次（每次间隔 1.5 秒），另有 10 次用于验证模板生成的版本（第 3 条末尾）。响应头 `RateLimit-Limit: 60`，用量远低于上限。没有调用 `render_diagram`，所以第 7 条里没有实机导出，依据是代码。
- 对 `npm view` / `npm pack`、Marketplace、Open VSX、ghcr 只做了读取。

---

## 先说三个与任务前提不一致的地方

1. **「40 个模板」其实是两套东西。** ① Studio 的 **40 套内置示例**（每个图型一套，中英双语，`web:src/features/studio/lib/examples.en.ts` / `examples.zh.ts`）；② 模板广场的 **54 个模板**（`web:src/features/templates/catalog/builtin-templates.ts` 一期 14 + 二期 14，加 `web:src/data/templates/phase3/*.ts` 26）。web 仓库里「40 个模板」一词指的是前者（例如 `web:docs/redesign/DIAGRAM_REVIEW.md:196`），任务书里的「示例从模板生成」也应指前者：每个图型一套、有 i18n、与图型 id 一一对应。本文第 2 条按前者回答，并列出后者的信息。
2. **README 里有三句话不能照现状保留**：「正文与标签不低于 12px」（第 1 条）、「确定性两阶段布局」（第 9 条之后的附录 A）、「双向高亮」（第 6 条）。
3. **GitHub Action 的 `style: true` 发现的问题全是 `info`，而 `info` 永远不计入 `fail_on`**（`action:action.yml` 的 `info_count` 说明；`action:CHANGELOG.md` 1.1.0）。「CI 用自家 Action 校验示例」能拦下错误和 `warning`（例如 `max-accent-colors`），拦不下 `no-literal-color`。细节见第 3 条。

---

## 1. 字号：真实规则

### 1.1 四个不同的数字

| 名称 | 值 | 管什么 | 出处 |
|---|---|---|---|
| `TYPE_SCALE` | title 24 / body 18 / label 14 / caption 12 | 旧（legacy）主题与布局度量用的字号阶梯 | `web:src/core/constants/TypeScale.ts:6-15` |
| `MIN_FONT_PX`（引擎） | **12** | 引擎里「文字」角色的下限；`clampFont` 把更小的提到 12 | `web:src/core/constants/TypeScale.ts:21`、`:36-39` |
| `FONT_ROLE_MIN` | text 12 / **badge 10 / annotation 10** | 按角色判断下限，徽标和批注可以是 10；没有逐处豁免 | `web:src/core/constants/TypeScale.ts:30-33`；守卫 `web:tests/core/FontScaleGuard.test.ts:3-8` |
| `PAPER_TYPE`（Paper 主题） | title 20 / group 12 / **node 14** / description 12 / **subtitle 11 / edgeLabel 11** / badge 10 | **生产默认主题**的字号表。subtitle 与 edgeLabel 归 annotation，所以 11 合规 | `web:src/core/theme/PaperTheme.ts:132-140`；角色 `:143-146`；`PAPER_MIN_TEXT_PX = 10` 在 `:149` |
| `MIN_FONT_PX`（样式规则） | **10** | `validate_dsl style:true` 的 `min-font-size`：DSL 里显式写的 `fontSize` 小于 10 → **error**（也比较引擎实测的字号） | `web:packages/style-rules/src/rules.ts:14`、`:121-130` |
| `capabilities.minFontPx` | **10**（取自样式规则的常量） | `list_diagram_types` 返回给客户端的值；源码注释写成「布局字号」，容易和引擎的 12 混淆 | `web:src/mcp/capabilities.ts:52` |
| `minScreenFontPx` | **8** | 屏上最小字号：画布上最小字号 × contain 缩放。预算按 contain ≥ 0.83、徽标 10px，所以 10 × 0.83 ≈ 8。**低于 8 报 `font-too-small`**；时间类图型（gantt / gitgraph / timeline）不受约束 | `web:src/import/budget.ts:10-11`；`web:src/lib/quality/canvasBudget.ts:13`、`:17`、`:75`、`:91-93`；`web:src/mcp/capabilities.ts:54` |

补充：LOD 降级文字（`MicroLODMixin`）用 `ANNOTATION_FONT_PX = 10`（`web:src/core/proxies/MicroLODMixin.ts:13`；`TypeScale.ts:20` 注释写明降级文字除外）。1280–1439 宽的屏幕上有 25 个模板的正文会低于 10px 屏上字号，是有意接受的（`web:docs/redesign/BACKLOG.md:162`）。

### 1.2 README 现状为什么不准确

`README.md:19`（`README.zh-CN.md:19` 同）写的是「one shared `TypeScale` for all diagrams, with no body or label text below 12 px at full detail」。核对结果：

- 「一个共享的 `TypeScale`」不对：生产默认是 Paper 主题，字号来自 `PAPER_TYPE`（节点 14、连线标签 11），`TYPE_SCALE`（18/14/12）是旧主题与部分布局度量在用。
- 「标签不低于 12px」不对：Paper 的连线标签是 **11px**，副标题 11px，徽标 10px。
- 「正文不低于 12px」成立（Paper 的 node 14、description 12、group 12），但这是 100% 缩放下的绘制字号；图被缩放进屏幕后屏上字号可以到 8px。

### 1.3 建议写法（只写能核实的）

英文：

> **Readable type.** At 100% zoom, node and description text is at least 12 px; edge labels and subtitles are 11 px and badges are 10 px. Diagrams are scaled to fit the canvas, and the on-screen size of the smallest text is kept at 8 px or more. The style check `min-font-size` rejects an explicit `fontSize` below 10 px.

中文：

> **可读的字号。** 100% 缩放下，节点与说明文字不小于 12px；连线标签和副标题为 11px，徽标为 10px。图会按画布缩放，屏上最小文字保持在 8px 以上。样式检查 `min-font-size` 会拒绝低于 10px 的显式 `fontSize`。

不要写：「`TypeScale`」（用户看不到这个名字）、「所有文字不低于 12px」。

---

## 2. 示例对照

### 2.1 模板在哪里、能否稳定读取

| 项 | 答案 | 出处 |
|---|---|---|
| 位置 | `web:src/features/studio/lib/examples.en.ts`（英文，约 1300 行）、`examples.zh.ts`（中文，逐行对齐，只有文案不同）。键 = 图型 id，共 **40** 个 | `examples.en.ts:1-5`；`examples.zh.ts:1-3`；`examples.ts:43-104`（分组与顺序） |
| 导出方式 | `export const EXAMPLE_DSL_EN = { flowchart: \`…\`, … } as const`、`EXAMPLE_DSL_ZH` 同；值是模板字符串。**不是 JSON，不是包的公开导出** | `examples.en.ts:5`；`examples.zh.ts:3` |
| 脚本能否读 | **能，已实测。** `examples.en.ts` 只有一条 `import type`（`:3`），`examples.zh.ts` 没有 import。Node 24.14 不加任何参数直接 `import` 两个文件，得到 40 / 40 个键。Node < 22.18 需要 `tsx` | 实测 |
| 稳定性 | 路径、导出名没有版本约定，web 重构可能搬走。建议脚本把 `animark-web` 提交号写死，并在 web 里加一个守卫测试（或导出一个 `examples.json`）再依赖它 | — |
| i18n 文案 | **含。** EN / ZH 两套完整；40 个 EN 全文扫描无任何中日韩字符，连 `// Question answered:` 注释都是英文；ZH 版同位置是 `// 回答的问题：` | 实测；`examples.en.ts:7` |
| `\\n` 转义 | mindmap 里有 `\\n`（DSL 层面的换行转义），脚本不能把它当真换行处理 | `examples.zh.ts:2` |
| `walkthrough { … }` 块 | 40 个里有 **20 个带**，本批的 10 个里有 7 个（architecture、c4、blastradius、flowchart、sequence、state、lineage）。已用公开端点验证：带 walkthrough 的原文可以直接过 `validate_dsl`，0 错 0 告警（见 3.3） | 实测 |
| 另一套（54 个模板） | DSL 在 `web:src/features/templates/catalog/dsl-sources.ts`（一期、二期）与 `web:src/data/templates/phase3/{ai,chaos,flows,platform}.ts`；汇总是 `TEMPLATE_REGISTRY`（`web:src/data/templates/registry.ts:12-32`）。**只有英文 DSL**（正文不含中文，但每个都有一行中文的 `// 回答的问题：…` 注释）；中文只有标题、简介、要点（`web:src/data/templates/meta/zh.ts`）。不适合当「双语示例」来源 | 实测 |

### 2.2 现有 10 个示例 ←→ 40 套内置示例

现有示例是**旧版**的同图型示例：标题、结构一致，但内容已被 web 后来的批次改写过（`web:docs/redesign/TEMPLATES_AUDIT.md`：8b–8d 去掉逐节点着色，10b 改写）。没有任何一个与现行模板逐字相同。

| 本仓库文件 | 图型 | 对应的内置示例键（`examples.en.ts` 起始行） | 现行模板标题 | 差异 |
|---|---|---|---|---|
| `examples/architecture/architecture.animark` | `architecture` | `architecture`（`:687`） | Global E-Commerce Multi-AZ Cloud Architecture | 本仓库多 4 处 `fill`/`stroke`、有 `description` 行，无 `walkthrough` |
| `examples/architecture/c4.animark` | `c4` | `c4`（`:583`） | Cross-Border E-Commerce Platform Container View (C4) | 本仓库多 `description`，无 `walkthrough` |
| `examples/architecture/blast-radius.animark` | `blastRadius` | `blastradius`（`:919`） | Payment Gateway Timeout Cascading Blast Radius & Circuit Breaker Topology | 本仓库结构不同（`zone r0…`），无 `walkthrough` |
| `examples/workflows/flowchart.animark` | `flowchart` | `flowchart`（`:6`） | High-Concurrency Checkout & Anti-Overselling Pipeline | 本仓库有 21 处颜色，现行为 `role:` 语义 |
| `examples/workflows/sequence.animark` | `sequence` | `sequence`（`:45`） | Distributed Order Creation & Payment Sequence | 本仓库有 16 处颜色 |
| `examples/workflows/state.animark` | `state` | `state`（`:71`） | E-Commerce Order Lifecycle Finite State Machine (FSM) | 本仓库有 25 处颜色 |
| `examples/planning-and-data/gantt.animark` | `gantt` | `gantt`（`:1136`） | E-Commerce Platform V3.0 Engineering Delivery Roadmap | 本仓库有 30 处颜色 |
| `examples/planning-and-data/fishbone.animark` | `fishbone` | `fishbone`（`:1112`） | Black Friday Peak Outage Root Cause Analysis (5M1E) | 本仓库有 8 处颜色 |
| `examples/planning-and-data/lineage.animark` | `lineage` | `lineage`（`:853`） | Lakehouse & Real-time Anti-Fraud Data Lineage（本仓库标题多 `Global E-Commerce`） | 本仓库无 `walkthrough` |
| `examples/planning-and-data/er-model.animark` | `er` | `er`（`:378`） | Core E-Commerce Transaction Data Model (DDD) | 本仓库有 7 处颜色 |

另外 `assets/examples/` 只有 6 张预览图（architecture、blast-radius、c4、fishbone、gantt、sequence），缺 flowchart、state、lineage、er；`examples/README.md` 没有引用它们。

### 2.3 模板里有没有不适合公开的名称

整份 40 套英文示例的扫描结果（大小写不敏感）：

| 内容 | 位置（`examples.en.ts`） | 评估 |
|---|---|---|
| **Stripe**、**PayPal**（真实支付公司，作为外部网关出现） | `contextmap :569`（`subtitle: Stripe / PayPal`）、`c4 :586`、`:598`、`:608`（walkthrough 文字也有）、`gantt :1151`；`kanban :256`（`Stripe 3DS Verification`）、`class :365` `:375`（`StripePayment` 类） | 指称性使用，不是侵权，但 README 声明「All names and figures are fictional」，与真实公司名矛盾。**本批的 10 个里受影响的是 c4 和 gantt。** 处理见 2.4 |
| **DHL / FedEx**（真实物流公司） | `journey :178` | 本批不选 journey，不影响 |
| `https://jira.ecommerce.internal/browse/`（虚构内网域名） | `kanban :248` | 无害，本批不选 |
| `10.0.0.0/16`、`us-east-1a/b`、`aws-route53` 等图标名、Aurora、Redis、Kafka、Flink、Iceberg、MySQL、Kubernetes | architecture 及其他 | 技术产品名与云厂商图标名（Route53、CloudFront 等），是图型表达需要的，保留（现行 architecture 的 `description` 仍写了它们，`examples.en.ts:689`） |
| 真实人名、邮箱、公网 IP | 无 | — |

54 个模板里还有 Stripe（10 处）、Envoy、Postgres 等同类名称；第三方技术名不处理，支付 / 物流 / 云厂商公司名同样适用上表的结论。

### 2.4 建议的 10 个示例清单

保持现有 10 个图型，**全部取自 40 套内置示例的英文版**，理由：这 10 个图型都在内置示例里；已用公开端点验证 10 个生成版本全部 `valid: true`、**0 错误、0 样式告警**（见 3.3），而现有版本共 **164 条**告警；10 个覆盖 architecture / c4 / blastradius（架构）、flowchart / sequence / state（流程）、gantt / fishbone / lineage / er（规划与数据）。

| # | 目录 / 文件名（保持现有路径） | 模板键 | 行数 | walkthrough | 需要处理的名称 |
|---|---|---|---|---|---|
| 1 | `examples/architecture/architecture.animark` | `architecture` | 66 | 有 | 无 |
| 2 | `examples/architecture/c4.animark` | `c4` | 27 | 有 | Stripe / PayPal（3 处） |
| 3 | `examples/architecture/blast-radius.animark` | `blastradius` | 32 | 有 | 无 |
| 4 | `examples/workflows/flowchart.animark` | `flowchart` | 38 | 有 | 无 |
| 5 | `examples/workflows/sequence.animark` | `sequence` | 25 | 有 | 无 |
| 6 | `examples/workflows/state.animark` | `state` | 35 | 有 | 无 |
| 7 | `examples/planning-and-data/gantt.animark` | `gantt` | 38 | 无 | Stripe / PayPal（1 处，`:1151`） |
| 8 | `examples/planning-and-data/fishbone.animark` | `fishbone` | 23 | 无 | 无 |
| 9 | `examples/planning-and-data/lineage.animark` | `lineage` | 28 | 有 | 无 |
| 10 | `examples/planning-and-data/er-model.animark` | `er` | 34 | 无 | 无 |

两点需要你拍板：

- **Stripe / PayPal。** 若生成器是「原样复制模板」，c4 和 gantt 会带真实公司名。要么在生成脚本里加一张替换表（`Stripe / PayPal Gateway` → `Payment Gateway`，只作用于这两个键），要么去 web 里改模板。我倾向前者，因为模板是 web 的产品内容，不该为门面仓库改。
- **文件名与键的映射**写在生成脚本里（上表第 1、2 列即映射），`blast-radius` ↔ `blastradius`、`er-model` ↔ `er` 是仅有的两个不同名。

---

## 3. 现有示例的校验结果

方法：对 `https://www.animark.org/api/mcp` 发 JSON-RPC `tools/call`，工具 `validate_dsl`，参数 `{ dsl, style: true }`，无 API Key，每次间隔 1.5 秒，共 10 次，无重试。端点是无状态的，不需要 `initialize`（`web:src/app/api/mcp/route.ts:1-2`）。

| 文件 | 图型 | `valid` | 错误 | 告警总数 | `no-literal-color`（行区间） | `max-accent-colors` |
|---|---|---|---|---|---|---|
| `architecture/architecture.animark` | architecture | true | 0 | 5 | 5（第 41–44 行，4 行） | — |
| `architecture/blast-radius.animark` | blastradius | true | 0 | 0 | — | — |
| `architecture/c4.animark` | c4 | true | 0 | 0 | — | — |
| `planning-and-data/er-model.animark` | er | true | 0 | 11 | 11（第 6–36 行，7 行） | — |
| `planning-and-data/fishbone.animark` | fishbone | true | 0 | 17 | 16（第 5–27 行，8 行） | 1（第 22 行：4 种非中性色，上限 3） |
| `planning-and-data/gantt.animark` | gantt | true | 0 | 36 | 35（第 5–42 行，30 行） | 1（第 13 行：4 种） |
| `planning-and-data/lineage.animark` | lineage | true | 0 | 0 | — | — |
| `workflows/flowchart.animark` | flowchart | true | 0 | 35 | 34（第 6–36 行，21 行） | 1（第 16 行：4 种） |
| `workflows/sequence.animark` | sequence | true | 0 | 20 | 20（第 6–29 行，16 行） | — |
| `workflows/state.animark` | state | true | 0 | 40 | 39（第 6–41 行，25 行） | 1（第 16 行：**5 种**） |
| **合计** | | 10 / 10 | **0** | **164** | **160** | **4** |

（告警总数 164 = 5+0+0+11+17+36+0+35+20+40；`no-literal-color` 160 + `max-accent-colors` 4。）

严重度：`no-literal-color` 为 **info**（用户文档的 scope；模板 scope 才是 warning，`web:packages/style-rules/src/rules.ts:97-98`），`max-accent-colors` 为 **warning**。没有 `error`，没有 `max-particle-edges` / `unsupported-semantic` / `shape-whitelist` / `single-routing`。

典型条目：`Hard-coded colour 'fill: cream100'`，修法：「删掉它，改用语义声明：role: service | store | queue | external | actor，或 status: / current / critical」。

### 3.3 生成版本的对照校验

把 10 个内置英文示例（含 `walkthrough` 块）原文发给同一个工具、同一参数，结果 10 / 10 `valid: true`，错误 0，告警 0。也就是说「示例从模板生成」后，这 10 个文件的样式告警从 164 降到 0。

结论：现有 10 个示例**语法全部有效**，但 7 个带有旧式逐节点着色，其中 4 个同时超过非中性色上限。它们是旧版内容，不是写错了。

---

## 4. 架构检查：5 条 `ARCH_*` 规则与代码逐条对照

代码：`web:src/features/arch-lint/rules.ts`（规则）、`types.ts`（ID、阈值）、`lintArchitecture.ts`（入口、抑制）、`ArchGraphAdapter.ts`（角色推断、适用图型）。

### 4.1 规则、级别、阈值

| 规则 | 级别（代码） | 触发条件（代码） | 锚定行 | 代码行 | `docs/arch-lint-rules.md` 的说法 | 结论 |
|---|---|---|---|---|---|---|
| `ARCH_DIRECT_DB_BYPASS` | error | 边的起点角色是 `ingress`（user / client / gateway / cdn / dns / alb / waf / person / actor 等），终点是 `database` 或 `storage`；终点是 storage 且起点名称含 cdn / cloudfront / edge / akamai / fastly 的放过；复制边忽略 | 该边所在行 | `rules.ts:36-65`、CDN 例外 `:20`、`:50` | 「A client or entry node connects straight to a database or storage. CDN-to-object-storage origins are allowed.」 | 一致。可补一句：API 网关和负载均衡也算入口 |
| `ARCH_CYCLIC_DEPENDENCY` | error | 只看 `compute` 节点之间的**同步**边（虚线 / 异步 / 消息队列 / 复制边 / 自环不计），强连通分量大小 ≥ 2 | 最短环的第一条边 | `rules.ts:149-181`；同步边 `:32` | 「Services call each other synchronously in a cycle」 | 一致 |
| `ARCH_SINGLE_POINT_DATABASE` | warning | 同一数据库被 **≥ 2 个 `compute` 节点**依赖，且：不是 multi-AZ、名称不含 replica / standby / slave / secondary / readonly / 副本 / 从库 / 备库、没有与其他数据库的连线、并且**不是「每个调用方都同时连着某个缓存」** | 数据库的声明行 | `rules.ts:185-236`；缓存条件 `:223-224` | 「Two or more services depend on a database with no multi-AZ, replica or cache in front」 | 基本一致，但「cache in front」比代码宽松的说法不准确：代码只要求每个调用方有一条边通向某个缓存，不要求缓存在该数据库前面 |
| `ARCH_UNBOUNDED_FANOUT` | warning | `compute` 节点同步直连的**不同下游节点数 > 阈值**（严格大于）；默认阈值 **6** | 服务的**声明行**（不是边所在行） | `rules.ts:240-268`（`:256` 严格大于）；`types.ts:84`（默认 6）；`lintArchitecture.ts:83-86`（≤ 0 或非数字回退 6） | 「calls more than 6 downstream nodes synchronously」 | 一致。阈值只能由 `lint_architecture` 的参数 `fanoutThreshold`（整数 1–100）修改（`web:src/server/mcp/public-server.ts:63`；`mcp@2.3.0:dist/tools.js:34-40`），DSL 里不能写 |
| `ARCH_ORPHAN_INFRA_NODE` | info | `compute` / `database` / `cache` 三种角色的节点没有任何非自环连线；名称或描述含 probe / probes / healthcheck / canary / 巡检 / 探针 的放过 | 节点声明行 | `rules.ts:272-300`（`ORPHAN_ROLES` `:273`） | 「A service, database or cache has no connections (probes excepted)」 | 一致 |

级别可以被 `severityOverrides` 覆盖（`types.ts:63-70`），但 MCP / 公开端点没有暴露这个入口，所以对用户而言级别是固定的。

### 4.2 适用图型

`architecture`、`c4`、`deployment`、`flowchart`、`component`（`web:src/features/arch-lint/ArchGraphAdapter.ts:13`；`web:src/lib/quality/renderQuality.ts:331`）。其他图型返回 notice `ARCH_LINT_UNSUPPORTED_DIAGRAM`，不报错（`types.ts:56`；`lintArchitecture.ts:145-147`）。与 `docs/arch-lint-rules.md` 第 3 行完全一致。注意：节点角色靠 id / 标签 / 图标里的关键词推断（`ArchGraphAdapter.ts:19-35`），普通 flowchart 的步骤文案命中关键词时降为 `auxiliary`（`:79`、`:94`），所以 flowchart 上很少出结果。

### 4.3 抑制注释语法

代码（`lintArchitecture.ts:11-63`）：

| 写法 | 作用 | 文档 |
|---|---|---|
| `// arch-lint-disable [规则 …]` 独占一行 | 整份 DSL | 一致 |
| `// arch-lint-disable [规则 …]` 在行尾 | 仅本行 | 一致 |
| `// arch-lint-disable-line [规则 …]` | 本行 | 一致 |
| `// arch-lint-disable-next-line [规则 …]` | 下一行 | 一致 |
| 不写规则名 | 全部规则 | 一致 |
| 规则名区分大小写 | — | 一致 |

文档**没写**、代码有的：规则名可用空格或逗号分隔（`:31`）；`--` 之后是注释原因（`:16`、`:31`）；未知规则名该项被忽略并给出 notice `ARCH_LINT_UNKNOWN_RULE`（`:36`）；另有 `ARCH_LINT_STALE_PIN` / `ARCH_LINT_STALE_LINK` 两种提示（`:112-139`）。**最容易写错的一点**：抑制按诊断的锚定行匹配，所以 `ARCH_UNBOUNDED_FANOUT`、`ARCH_SINGLE_POINT_DATABASE`、`ARCH_ORPHAN_INFRA_NODE` 的 `disable-next-line` 要写在**节点声明行**上面，不是连线上面；文档示例用的 `ARCH_DIRECT_DB_BYPASS` 锚在边上，所以示例是对的，但换成别的规则照抄会失效。

### 4.4 建议

`docs/arch-lint-rules.md` 保留，补三处：上面的「锚定行」一列（尤其 fanout 的 `disable-next-line` 位置）、`--` 原因和逗号分隔、SINGLE_POINT 的缓存条件改为「every calling service also connects to a cache」。

---

## 5. MCP：`@animark-org/mcp` 2.3.0

### 5.1 工具与参数（已发布的 2.3.0，`dist/tools.js`）

| 工具 | 参数 | 行 | 说明 |
|---|---|---|---|
| `list_diagram_types` | 无 | `:17-22` | 40 个图型、骨架、能力 |
| `validate_dsl` | `dsl`（1–100000 字符） | `:23-28` | **只有 `dsl`，没有 `style`**。公开端点支持 `style: true`（`web:src/server/mcp/public-server.ts:55`），桥没有转发这个参数。桥另外在客户端加 `PIN_UNSUPPORTED_TYPE` 告警（`:7-15`） |
| `lint_architecture` | `dsl`；`fanoutThreshold`（整数 1–100，可选，默认 6） | `:29-43` | |
| `render_diagram` | `dsl`；`outputPath`（可选，`.svg`，不得含 `..`、不得是符号链接、必须在输出根目录内）；`theme`（`paper` / `paper-dark` / `light` / `dark`）；`locale`（`en` / `zh-CN`）；`colorMode`（`semantic` / `literal`） | `:44-64` | 返回 SVG + PNG 预览 + Studio 链接。PNG 超过 2 MiB 时服务端省略（`web:public-server.ts:15`） |
| `sync_to_cloud` | `title`（1–120）、`dsl`、`projectId`（uuid，可选）、`orgId`（uuid，可选） | `:65-75` | 需要 `ANIMARK_API_KEY` |
| `list_workspaces` | 无 | `:76-81` | 需要 `ANIMARK_API_KEY` |

另有 prompt `diagramming_guidelines`（`mcp@2.3.0:README.md:54`）。**公开端点比桥多一个工具 `sync_from_codebase`**（`web:public-server.ts:105-122`），桥没有转发。所以文档站「六个工具」（`web:src/features/docs/data/pages/mcp-server.ts:104`）对桥是对的，对「端点上有多少工具」不是。

### 5.2 环境变量（`mcp@2.3.0:dist/client.js:14-36`、`dist/index.js:24-26`）

| 变量 | 默认 | 说明 |
|---|---|---|
| `ANIMARK_API_URL` | `https://www.animark.org/api/mcp` | 只接受 `https:`，不得带账号、查询串、片段（`:26-30`） |
| `ANIMARK_API_KEY` | 无 | 以 `Authorization: Bearer` 发送（`:136-137`） |
| `ANIMARK_MCP_OUTPUT_DIR` | 工作目录 | `outputPath` 的根 |
| `ANIMARK_API_BASE_URL`、`ANIMARK_API_TOKEN` | — | 1.x 旧名，仍可用（`:17`、`:33`） |

其他行为：请求超时 60 秒（`:13`），不跟随重定向（`:143`），`User-Agent: animark-mcp/<版本>`（`:132`），令牌在输出里被替换成 `amk_***`（`:50-52`）。

### 5.3 版本与「加版本检查」的依据

- 已发布：`2.3.0`（2026-12-18，npm `latest`）。本仓库所有文档仍写 `@2.0.0`（见第 8 条）。
- 2.3.0 的 CHANGELOG 写明「需要批次 8e 或更新的 animark-web 服务端」，旧服务会忽略 `colorMode` / `locale` 并拒绝 `paper` / `paper-dark`（`mcp@2.3.0:CHANGELOG.md:5`）。桥**没有任何版本检查**：不调 `initialize`、不调 `tools/list`。
- 可用的探测信号：`list_diagram_types` 返回的 `capabilities.schemaVersion`（现为 1）和 `capabilities.themes`、`locales`（`web:src/mcp/capabilities.ts:15`、`:47-57`）；`validate_dsl` 的 `tools/list` 入参里有没有 `style`（GitHub Action 1.1.0 就是这样探测的，`action:CHANGELOG.md`）。注意公开服务的 `serverInfo.version` 是 `2.1.0`（`web:public-server.ts:42`），它是「工具集版本」，与桥的 `2.3.0` 是两个编号，不能拿来互相比较。

### 5.4 批次 17：额度与错误码（读 `web:src/server/mcp/quota.ts`、`web:src/lib/billing/mcp-rate-limits.ts`，不是文档）

额度（每分钟请求数，固定 60 秒窗口，`web:src/server/mcp/public-limits.ts:7`）：

| 身份 | 上限 | 计数方式 | 出处 |
|---|---|---|---|
| 匿名 | **60 / 分钟 / IP** | **进程内计数**，多实例时是「每 IP 每实例」，不是全局承诺。另有单实例总量 600 兜底 | `mcp-rate-limits.ts:6`；`public-limits.ts:10`、`:12-52` |
| Free 密钥 | **120 / 分钟** | 共享库（`mcp_authorize`），按账号 | `mcp-rate-limits.ts:8` |
| Pro 密钥 | **300 / 分钟** | 同上 | `:9` |
| Team 密钥 | **600 / 分钟 / 付费席位**，工作区桶上限 = 600 × 付费席位数 | 同上；上限在数据库函数里计算，本仓库看不到 SQL，只能确认常量 | `:10-11` |
| 单个密钥防滥用熔断 | 3000 / 分钟 | 不论档位 | `:13` |
| `/api/mcp/sync`（写云端） | 30 / 分钟 / 密钥 | 共享库 | `:14`；`web:src/app/api/mcp/sync/route.ts:22-43` |
| 请求体 | 256 KiB；DSL 参数 ≤ 100000 字符 | — | `public-limits.ts:6`；`public-server.ts:37` |

这是**速率配额，不是 AI 积分**：确定性工具不碰积分账本（`web:src/app/api/mcp/route.ts:3`；`mcp-rate-limits.ts:2`），所以桥里 402 的提示分支对 `/api/mcp` 实际不会触发（`mcp@2.3.0:dist/client.js:181-182`）。

错误码（`quota.ts`，响应体同时含 JSON-RPC 的 `error.code = -32000` 和顶层 `code` / `message` / `scope` / `plan` / `limit` / `remaining` / `retryAfter` / `resetAt` / `upgradeUrl`，`:65-80`）：

| `code` | HTTP | 条件 | 头 | 行 |
|---|---|---|---|---|
| `anonymous_ip_limit` | 429 | 匿名超过 60 / 分钟；消息提示设置 `ANIMARK_API_KEY` | `Retry-After`、`RateLimit-*` | `:104-123` |
| `plan_quota_exhausted` | 429 | 有效密钥超过档位上限；Team 档消息里没有升级链接 | `Retry-After`、`RateLimit-*` | `:225-241` |
| `abuse_limit` | 429 | 单密钥超过 3000 / 分钟 | 同上 | `:210-224` |
| `invalid_api_key` | 401 | 密钥无效、吊销、过期、格式错。**仅当环境变量 `MCP_STRICT_KEYS` 打开**；默认关闭时退回匿名桶并只记日志（`quota.ts:166-171`），也就是说带了错密钥的用户**得不到 401** | `WWW-Authenticate: Bearer error="invalid_token"` | `:126-144`、开关 `:41-44` |
| `account_suspended` | 403 | 账号被停用 | — | `:208-209` |
| `quota_unavailable` | 503 | 计数库不可用或返回未知原因；匿名请求不受影响 | `Retry-After: 5` | `:180-198`、`:242-244` |
| `RATE_LIMITED` | 429 | `/api/mcp/sync` 超过 30 / 分钟（沿用旧码） | `Retry-After` | `sync/route.ts:34-43` |

`/api/mcp/sync` 与令牌接口另有（`web:src/server/mcp/sync-service.ts:10-18`；`web:src/server/mcp/route-helpers.ts:17`）：`INVALID_DSL`、`VALIDATION`（400）、`FORBIDDEN`（403）、`NOT_FOUND`、`FREE_PROJECT_LIMIT_REACHED`（403，个人空间 Free 3 个项目上限）、`TEAM_SUBSCRIPTION_REQUIRED`（403）、`CONFLICT`、`DB`；令牌：`LIMIT`（409，每人最多 **10 个**有效令牌，`web:src/server/mcp/token-service.ts:10`）、`UNAUTHORIZED`、`SSO_REQUIRED`（403）。

**线上是否开了 `MCP_STRICT_KEYS`**：从仓库无法回答，因为它是 Vercel 环境变量（`web:docs/deploy-vercel-env.md:34` 只写「可选，默认关」），本批不允许读生产配置，也不应该用伪造的密钥去探测线上。写文档时对「无效密钥」不要承诺 401；等你确认线上开关后再定。

### 5.5 API Token 在 Studio 里的实际菜单路径

1. 右上角头像按钮（可访问名称「User menu」/「用户菜单」，`web:src/features/account/components/account-menu-dropdown.tsx:129-133`；`web:src/lib/i18n/messages/en.ts:9`）。
2. 菜单项 **「API Token」**（英文）/ **「API 令牌」**（中文）（`account-menu-dropdown.tsx:46`；`en.ts:23`；`zh.ts:21`）。登录用户都会看到，菜单规则里没有套餐限制（`web:src/lib/account/menu-rules.ts:29`）。
3. 打开「账户设置」弹窗并停在 `API Token` 标签，里面是「创建 API Token」，可选 30 / 90 / 365 天或永不过期，明文只显示一次（`web:src/features/account/components/settings-dialog.tsx:15`；`web:src/features/api-tokens/components/api-tokens-panel.tsx:104-107`；`en.ts:141`）。
4. 直达：`/settings/tokens` 会重定向到 `/projects?settings=tokens` 并自动打开该弹窗（`web:src/app/(dashboard)/settings/[tab]/page.tsx:7-13`）。

**所以 `Settings → API Tokens` 是错的**：没有名为 Settings 的菜单项，标签是单数 `API Token`。出现这句话的地方：`integrations/mcp/README.md:54`（本仓库）、`mcp@2.3.0:README.md:87`、桥的错误提示 `mcp@2.3.0:dist/client.js:119`、服务端 401 文案里的 `${siteUrl()}/settings`（`quota.ts:112`、`:132`，该地址会重定向到项目页，能用但不指向令牌页）。

另一处不一致：`web:src/lib/i18n/messages/en.ts:1039`（服务条款）写「Paid and eligible users may generate…API Tokens」，但 `issueToken`（`token-service.ts:84-108`）只检查 10 个上限，Free 用户也能签发，限流档位里也有 Free 120/分钟。文案应以代码为准：所有登录用户都可以。

---

## 6. 各包现状

查询时间 2026-12-21。

| 包 | 最新已发布 | 发布日期 | 安装命令 | 仓库里还没发布的 |
|---|---|---|---|---|
| `@animark-org/mcp` | **2.3.0**（npm `latest`） | 2026-12-18 | `npx -y @animark-org/mcp@2.3.0 init`；配置里 `args: ["-y", "@animark-org/mcp@2.3.0"]`；Node ≥ 20 | 本地 `mcp-server` 的 `main` 比 `origin/main` 多 3 个提交，`origin/main` 在 2.2.2，2.3.0 已发布但对应提交还没推（`../mcp-server`：`ahead 3`）。核对发布物以 npm 包为准 |
| `@animark-org/embed` | **1.1.0**（npm `latest`） | 2026-12-15 | `npm install @animark-org/embed` | `origin/main` 的 `package.json` 已是 **1.2.0**（`embed:CHANGELOG.md` 1.2.0：`locale`、拒绝同源 `baseUrl`、**许可证改为 MIT**），**未发布**。同源 `baseUrl` 是行为变更，文档不能提前写 |
| `@animark-org/github-action` | GitHub Action，不在 npm。tag **`v1.1.0`**，浮动 tag **`v1`**，GitHub Release `v1.1.0`（Latest） | Release 2026-12-20 21:10Z（CHANGELOG 写 12-21） | `uses: animark-org/github-action@v1`（或固定到 SHA） | 无。`action.yml` 的运行环境 `node24`；新增 `style`、`previews`、`locale`、`on_service_error` 输入和 `info_count`、`unchecked_count` 输出（`action:action.yml`） |
| `@animark-org/runner`（CLI） | **1.0.1**（npm `latest`） | 2026-12-15 | `npx @animark-org/runner --help`；`npm install -g @animark-org/runner`（装出 `animark` 命令）；Node **≥ 22.17**（`runner:README.md`），注意与 MCP 的 Node 20 不同 | `origin/main` 的 `package.json` 是 **1.1.0**（`--theme paper`、`--color-mode`、`--locale`、`--timeout`、`lint --style`），**未发布到 npm**（git tag 只有 `v1.0.0`、`v1.0.1`） |
| ghcr 镜像 `ghcr.io/animark-org/runner` | README 与部署模板默认 **`1.2.0`**（无 ffmpeg）、`1.2.0-ffmpeg`；`latest` / `no-ffmpeg` / `ffmpeg` 为浮动别名 | web 的 `packages/runner-server/CHANGELOG.md` 写 1.2.0 = 2026-12-20 | `docker pull ghcr.io/animark-org/runner:1.2.0`（需先 `docker login ghcr.io`） | **镜像不公开**：匿名访问 tag 列表返回 403，用本机 PAT 查组织包也是 403 / 404，所以「ghcr 上实际有哪些 tag」我无法核实，只能引用 runner 仓库 README 和 web 的变更日志（`runner:README.md` 镜像表；`web:packages/runner-server/CHANGELOG.md:5`）。向外部写「公开镜像」是错的，README 自己也写了 not public |
| `animark-vscode`（扩展） | **0.3.0**，VS Code Marketplace，发布者 `animark-org`，扩展 id `animark-org.animark-vscode` | 2026-12-20 | 在扩展面板搜索 `AniMark`，或 `code --install-extension animark-org.animark-vscode` | **Open VSX 上不存在**（`Extension not found`）。仓库 git tag 只有 `v0.2.0`（0.3.0 没打 tag）。仓库 `package.json` 版本 0.3.0，与市场一致 |
| Agent Skill | 没有独立发布的包，随 `@animark-org/mcp` 一起分发（`skills/animark/`，在 npm 包的 `files` 里）和 `animark-org/mcp-server` 仓库；skill 的 `license: ISC`，`name: animark` | 随 2.1.0 起 | `npx skills add animark-org/mcp-server`；或把 `skills/animark` 复制到 `.claude/skills/` / `.cursor/skills/`（`mcp@2.3.0:README.md:56-80`） | 复制方式要求本地有仓库克隆，文档应说明 |

与本仓库的冲突（这些说法现在是错的）：

- `integrations/vscode/README.md:3-5`：「Version 0.1.0 … not listed on the VS Code Marketplace or Open VSX yet」→ 实际 Marketplace 有 0.3.0，Open VSX 没有。
- `CHANGELOG.md:13-14`：扩展 0.1.0「two-way highlighting… Not yet listed on a marketplace」；`ROADMAP.md:6`：「Publish the VS Code extension to the VS Code Marketplace and Open VSX」→ Marketplace 部分已完成，Open VSX 未完成。
- **「双向高亮」没有代码支撑**：扩展里没有任何监听光标选择的代码（`vscode:src` 全文没有 `onDidChangeTextEditorSelection`），预览是以 `data:image/svg+xml` 载入的静态图（`vscode:src/webview/main.ts:98`），唯一的画布 → 源码跳转是点击**诊断横幅**触发 `revealLine`（`vscode:src/webview/main.ts:87-96`；`vscode:src/preview.ts:269-305`）。`README.md:22`、`README.zh-CN.md:22`、`CHANGELOG.md:13` 的「two-way highlighting / 双向高亮」应删。扩展自己的 README 也没有这个说法（`vscode:README.md` Features）。
- 文档站同样落后：`web:docs/integrations.json` 把 runner 和 VS Code 标为 `beta` / `coming`，VS Code 的安装按钮是「先在浏览器里用 Studio」（`:35`、`:49`、`:56`），而 Marketplace 已有 0.3.0；runner 写「Beta access: request it from us」（`:39`、`:42`），而 npm 包是公开的。这是 web 的事，本仓库不该复制那个状态。

---

## 7. 导出

### 7.1 现在能不能按 paper 主题、语义配色导出 PNG

**能，而且这两个就是默认值。** 命令：

```bash
# 本地 runner（私有镜像，需要 animark daemon start）
animark render diagram.animark -o diagram.png --theme paper --color-mode semantic --locale en --scale 2

# 云端
animark render diagram.animark -o diagram.png --backend cloud --theme paper --color-mode semantic
```

出处：`runner:src/cli.ts:20-21`（用法）、`:68-74`、`:141-146`（`--theme` 默认 `paper`、`--color-mode` 默认 `semantic`、`--scale` 0.5–4 默认 2）；`runner:README.md` 「`--theme` takes `paper` (default, same as `light`) …」。MCP 等价参数：`render_diagram` 的 `theme` / `colorMode` / `locale`（第 5.1 条）。

现实限制，写文档时要分清：

| 场景 | 情况 | 出处 |
|---|---|---|
| **npm 上的 CLI 1.0.1** | 没有 `--theme paper`、`--color-mode`、`--locale`（它们在 1.1.0，未发布）。但服务端 8e 之后 `light` 就是 Paper 浅色、`dark` 就是 Paper 深色，所以 `--theme light` 得到的也是 Paper，语义配色是服务端默认 | `runner:CHANGELOG.md` 1.1.0；`web:docs/redesign/batch-8e-pr.md:38` |
| **云端 PNG** | 只有一张**固定大小的预览位图**，`--scale` 不生效；PNG 超过 2 MiB 时服务端不返回，CLI 报「The cloud did not return a PNG…」。云端不支持 gif / mp4 | `runner:src/client.ts:362-374`；`runner:README.md`「fixed-size PNG preview」；`web:src/server/mcp/public-server.ts:15` |
| **本地 runner PNG** | 支持 `--scale`（默认 2）；镜像不公开 | `runner:src/client.ts:346-348` |
| 想要 PNG 又不想装私有镜像 | 云端预览 PNG，或导出 SVG 再自己光栅化 | — |

我没有实机调用 `render_diagram`（本批对公开端点只授权 `validate_dsl`），以上来自代码与 README。

### 7.2 8e 是否完成、导出与 Studio 画布是否一致

- **8e 已完成并在 web 的 `main` 上**：统一出口 `web:src/features/export/render-diagram.ts`；`web:src/mcp/capabilities.ts:9` 已经从它导入 `DIAGRAM_THEME_NAMES`、`RENDER_LOCALES`；MCP / runner / 离线 HTML 全部汇到 `renderSvgHeadless`（`web:docs/redesign/batch-8e-pr.md:6-15`）。同级仓库 `mcp@2.3.0`、`runner 1.1.0` 已转发新参数（`:72`）。
- **一致性的证据范围**：`web:src/mcp/__tests__/render-consistency.spec.ts`，40 图型 × 中英 × 浅深 = 160 套，Studio 的 **SVG 导出**对 5 个无头出口，同尺寸光栅化后差异 < 0.5%（`batch-8e-pr.md:15`）。
- **没有证据的部分**：Studio 的 **画布 PNG 导出**走 Canvas 指令，是另一条绘制路径，与 SVG / 无头出口没有做过像素比对；BACKLOG 里这一项仍是未勾选（`web:docs/redesign/BACKLOG.md:131`，阈值计划 ≤ 3%）。所以结论是：**SVG 导出 = 无头 PNG / SVG，已测；与 Studio 画布屏幕渲染「一致」未被测过**。
- 其他已知差异：静态导出不含粒子 / 流动（`batch-8e-pr.md:12`）；mindmap 与 quadrant 的粒子画布与动画 SVG 相反（`BACKLOG.md:102-103`，只影响动画 SVG）；导出底色用 Paper 画布色 `#FAF8F5` / `#0F0E0D`（`BACKLOG.md:137`）。
- **线上是否已部署 8e**：BACKLOG 的「合并后在线上做一次 MCP 端到端验证」仍未勾选（`BACKLOG.md:133`），我只能确认 `validate_dsl style:true` 在线上可用（第 3 条的响应就是证明），无法用 `validate_dsl` 验证 `render_diagram` 的 `theme` 参数。因此生成预览图前，先做那条端到端验证。
- 并发：无头渲染仍是串行队列（`BACKLOG.md:132`），批量导出 10 张图时云端是单路，别并发。

---

## 8. 文档站重叠（`web:src/features/docs/data/registry.ts`）

站点路径是 `https://www.animark.org/docs/<slug>`。

| 本仓库文件 | 文档站里重叠的页面 | 重叠程度 | 建议 |
|---|---|---|---|
| `docs/quickstart.md`（Studio 里粘贴示例、基础语法、工具链接） | `getting-started/first-diagram`「Get started in 5 minutes」（模板 / AI / 手写 5 行三条路径，`web:…/first-diagram.ts:5-74`）；`getting-started/install`「Install and connect」（`install.ts:69`）；`getting-started/syntax-basics` | 高：主题完全相同，且站点版更全 | **缩成一页入口并链接**：保留「粘贴到 Studio」的最短例子（它是这个仓库自己的 README 流程），其余改链接到 `/docs/getting-started/first-diagram` 与 `/docs/getting-started/syntax-basics` |
| `docs/arch-lint-rules.md` | **没有对应页面。** 站点只在 `integrations/github-action` 里提到一次抑制注释（`github-action.ts:83-84`）、在 `integrations/mcp-server` 的工具表里写了一行（`mcp-server.ts:109`）；`reference/diagram-visual-spec` 讲的是样式规则，不是 ARCH 规则 | 无重叠 | **保留，这是唯一权威说明**（`web:docs/standards/diagram-dsl-style-guide.md` 是内部文档）。按第 4 条补三处后，站点和各包的 README 都可链接到它 |
| `integrations/mcp/README.md` | `integrations/mcp-server`「MCP Server」（安装、手动配置、各客户端配置路径、三种接入方式、6 个工具表、渲染方式，`mcp-server.ts:33-136`） | 高：安装命令、工具表、环境变量全部重叠。站点的包版本来自 `docs/integrations.json`，不手写版本号，本仓库却钉死了 `@2.0.0`（已过期） | **缩成链接页**：保留 3 行摘要 + 到站点页和 `animark-org/mcp-server` 的链接；工具表和环境变量改链接，不要再复制（它已经落后：缺 `locale` / `theme` / `colorMode`，还写错了令牌菜单路径）。如要保留命令，用不带版本的 `@latest` 或链接 |
| `integrations/vscode/README.md` | `integrations/vscode-extension`「VS Code / Cursor 扩展」（安装、预览与诊断、`@pin`、快捷键与命令，`vscode-extension.ts:7-86`）；另有扩展自己 README（0.3.0，更完整） | 高；本仓库版本是 0.1.0 时代的，已经错（第 6 条） | **改成链接页**：指向 Marketplace 与站点页，删掉版本、设置表、功能列表 |
| `examples/` | `/templates` 模板广场（54 个，含交互预览和「在 Studio 打开」）；文档站每个图型一页，含示例 | 部分重叠：站点示例是交互式的，这里是可复制的文件 | **保留**：「可下载的 `.animark` 文件 + 预览图」是本仓库独有价值；README 里加一句指向模板广场 |
| `README.md` 的 Features / Quick start | 站点首页与 `getting-started/what-is-animark` | 营销性重叠 | 保留，但按第 1 条和附录 A 改准确 |

另外：站点把 runner、VS Code 标成 beta / coming 是过期状态（第 6 条），本仓库不应复制。

---

## 9. 「AniMark」写法在本仓库出现的所有位置

大小写不敏感地扫描全部文本文件（排除 `.git`），区分大小写统计：

| 写法 | 数量 | 说明 |
|---|---|---|
| `Animark`（目标写法） | 21 | 正文 |
| `animark` | 62 | 代码块、路径、命令、域名 |
| `animark-org` | 35 | 组织名 / 包作用域 |
| `ANIMARK_*` | 3 | 环境变量名（`integrations/mcp/README.md:50-52`），不改 |
| **`AniMark`（要改的）** | **2 处文本** | 见下 |

| 位置 | 内容 | 建议 |
|---|---|---|
| `integrations/mcp/README.md:58` | 「…draw its call chain as an **AniMark** sequence diagram」 | 改为 `Animark` |
| `LICENSE:17` | 「The "Animark" / "AniMark" names, logos and other trademarks.」 | **不要机械替换**：这一行是商标保留条款，同时列出新旧两种写法有意义（保护旧写法）。要不要保留旧写法是法律文字，由你决定；我的建议是保留原样，并在提交说明里写明这是有意的 |

没有出现在：`README.md`、`README.zh-CN.md`、`docs/`、`examples/`、`.github/`（Issue / PR 模板）、`ROADMAP.md`、`CHANGELOG.md`、`SECURITY.md`。PNG 图片里的文字没有检查（需要看图，本批没做）。

仓库外同样要改的（本批不改，只列数量，用 `git grep -c 'AniMark' origin/main`）：`mcp-server` 32 处 / 13 文件（含 npm `description`「AniMark MCP bridge」`mcp@2.3.0:package.json`、错误文案 `dist/client.js:119`、`skills/animark/SKILL.md` 标题）、`runner` 19 / 11、`vscode-animark` 116 / 22、`github-action` 54 / 17（含 `action.yml` 的 `description`、README 标题「AniMark Architecture Diff & Lint」）、`animark-web` 120 / 43（`src`、`packages`、`docs/integrations.json`、`README.md` 范围内）；`embed` 0。注意 npm 包描述一经发布只能靠发新版本改，所以 MCP、runner 等包的描述要等下一次发布顺带改。

---

## 附录 A：README 其余说法的核实（「只写能核实的说法」）

| 现状（`README.md` 行号） | 结论 | 依据 | 建议写法 |
|---|---|---|---|
| `:17` 40 种内置图型 | **属实** | `web:src/features/studio/lib/examples.ts:1`（40 套）、`web:src/config/diagram-types`（`DIAGRAM_TYPE_IDS`）、MCP「40 diagram types」 | 保留 |
| `:18` 「Deterministic two-phase layout: nodes are placed first, then edges are routed, so the same text produces the same picture」 | **不能保留** | ① 布局是 **5 阶段**流水线（节点放置、端口分配、连线路由、捆绑、标签物理），不是两阶段（`web:src/core/layout/BaseLayoutAssembler.ts:43-45`）。② 标签防碰撞在两个标签中心完全重合时用 `Math.random()` 打破平局（`web:src/core/layout/utils/LabelPhysicsCollider.ts:125-126`、`:152-153`，从 `BaseLayoutAssembler.ts:337` 和 `DAGLayoutEngine.ts:718` 调用），所以「同一文本必然同一图」没有被保证；web 的文档里也没有任何一页做这个承诺 | 改成：「Layout is automatic: you describe nodes and connections, Animark places and routes them. Pin nodes with `@pin` when you want a fixed position.」（`@pin` 在 16 个图型上有效，`mcp@2.3.0:CHANGELOG.md` 2.2.0） |
| `:19` 字号 | **不准确** | 第 1 条 | 用 1.3 的写法 |
| `:20` 5 条 `ARCH_*` 规则 | **属实** | 第 4 条 | 保留；链接到 `docs/arch-lint-rules.md` |
| `:21` 「`npx` 运行，画图、校验、体检无需任何配置」 | **属实** | 匿名端点允许无密钥调用 validate / lint / render，60 次 / 分钟 / IP（`web:src/app/api/mcp/route.ts:1-2`；第 5.4 条） | 保留；加一句「without an API key you share a per-IP limit」 |
| `:22` 「VS Code extension: live preview with two-way highlighting」 | **不属实** | 第 6 条 | 改成：「**VS Code extension**: live side preview, diagnostics while you type, and SVG / PNG export.」，链接到 Marketplace |
| `:50-57` `@animark-org/mcp@2.0.0` | **过期** | 已发布 2.3.0 | 改 2.3.0（你已决定）。2.3.0 需要 8e 之后的服务端，线上端点满足（有 `validate_dsl style:true`，但 `render_diagram` 的新参数未实测，见第 7 条） |
| `:57` Node.js 20 | **属实** | `mcp@2.3.0:package.json` `engines.node >=20` | 保留。注意 runner CLI 要 22.17 |
| 示例 README「All names and figures in these examples are fictional」 | **将不再属实** | 生成版本的 c4 / gantt 含 Stripe / PayPal（第 2.3 条） | 按 2.4 的两个办法之一处理后再保留这句 |
| `README.md:7` npm 徽章只展示 `@animark-org/mcp` | 属实 | — | 补 embed、runner、Marketplace 徽章前，先确认各自真实发布（embed 1.1.0、runner 1.0.1，不是仓库里的 1.2.0 / 1.1.0） |

## 附录 B：与「已定」事项相关的风险（下一批开工前读）

1. **Action 校验示例**（已定）：Action 只处理 **PR 里改动的文件**，经 GitHub API 读取；`style: true` 的发现是 `info`，不计入 `fail_on`，`fail_on: warning` 才能拦 `max-accent-colors`。**要拦「字面颜色」**，需要在 CI 里额外加一步（例如对生成产物做 `git diff --exit-code`，保证示例 = 模板生成物，这比校验更强）。公开端点无密钥时 60 次 / 分钟 / IP，GitHub 托管 runner 共享出口 IP，建议配 `api_key`（Free 120 / 分钟）。
2. **预览图用 CLI / runner 导出**（已定）：能用的是 **云端 PNG（固定尺寸预览）** 或自己部署的私有镜像；npm 上的 CLI 1.0.1 没有 `--theme paper`（可用 `--theme light` 得到同样的 Paper 浅色）。批量导出别并发（第 7 条）。
3. **MCP 版本检查**（已定）：见 5.3，建议用 `list_diagram_types` 的 `capabilities.schemaVersion` / `themes`，不要用 `serverInfo.version`。
4. **补齐 Action、CLI、embed、Skill 与额度**（已定）：第 6 条的两个「仓库已改、未发布」项（embed 1.2.0、runner 1.1.0）在文档里**只能写已发布的 1.1.0 / 1.0.1**，否则用户装不到文中的功能（例如 `--theme paper`、embed 的 `locale`）。
5. 令牌菜单路径、`Settings → API Tokens` 要同步改（第 5.5 条），涉及本仓库 `integrations/mcp/README.md:54`，以及 `mcp-server` 仓库（下次发版）。
