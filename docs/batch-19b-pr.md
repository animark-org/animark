# 批次 19b：门面仓库对齐

分支 `redesign/batch-19b-align`（基于 `origin/main` = `c85d6cb`，已含 19a）。**未推送、未开 PR、未打 tag、未改仓库设置、未连远程数据库。** `animark-web` 只读（读了 `e12de2b1`，审计时是 `68a1122`，示例源文件内容以 `e12de2b1` 为准，已写进 `examples/README.md`）。

## 改了什么

- **示例 = 生成物。** 新增 `scripts/sync-examples.mjs`（`--write` / `--check` / `--validate`），从 Studio 的 40 套内置英文示例生成 10 个 `examples/**/*.animark` 和 `examples/README.md` 的表格（含标题与预览图列，并写入 animark-web 提交号）。文件名与键的映射、Stripe / PayPal 替换表（只作用于 `c4`、`gantt`，每条要求精确匹配次数，模板变动会让脚本报错；替换后全文扫描不含 stripe / paypal）都在脚本里。README、README.zh-CN、`docs/quickstart.md` 里的快速上手示例用标记块 `<!-- example:sequence:start/end -->` 嵌入，同样由脚本生成和检查。
- **预览图。** `assets/examples/` 10 张 2 倍 PNG（含新增 flowchart、state、lineage、er-model），`assets/studio-overview.png` 换成公开 Studio 的画布截图（默认打开的是 flowchart 示例，未登录状态，无个人信息）。
- **README（中英同步）：** 删掉三句无法核实的话，字号、布局、VS Code 改用审计里的写法；MCP 改 2.3.0；新增 Integrations / 集成（MCP、VS Code、GitHub Action、CLI、Embed SDK、Agent Skill）；加 X 账号 @animark_org；不提 runner 镜像。
- **`integrations/`** 改为链接页（每页 3–5 行摘要 + 安装命令 + 文档站和仓库链接）：mcp、vscode、github-action、cli、embed。MCP 页只留额度摘要，令牌路径为头像菜单 → API Token（API 令牌）或 `/settings/tokens`，不写「无效密钥返回 401」。
- **`docs/quickstart.md`** 缩成入口页；**`docs/arch-lint-rules.md`** 补了锚定行、`--` 原因与逗号分隔、SINGLE_POINT 的缓存条件（另顺带写了 fanout 阈值只能由 `fanoutThreshold` 改）。
- **CHANGELOG** 按各包实际发布记录重写，每段链接各包 CHANGELOG；**ROADMAP** 去掉 Marketplace 与图库两项，只剩 Open VSX。
- **Issue 模板**：影响端加 GitHub Action、CLI / runner、Embed SDK（bug 与 rendering 两个模板）；bug 模板的环境提示加各包版本。
- **CI** `.github/workflows/ci.yml`：(a) 对 PR 中改动的示例跑 `animark-org/github-action`，固定到 v1.1.0 的提交 SHA `906f63a…`（行尾注释 `# v1.1.0`），`style: true`、`fail_on: warning`、不配 API Token、不渲染预览；(b) README 与 MCP 页固定的 MCP 版本与 npm latest 比较，落后只出警告；(c) `scripts/check-links.mjs` 检查 Markdown 相对链接（不联网）。`actions/checkout` 也固定到 SHA（v4.2.2）。
- `LICENSE` 第 17 行的「AniMark」按已定保留（商标保留条款）。其余「AniMark」已清零（`docs/ALIGN_AUDIT.md` 作为历史记录里的引用不动）。

## 需要说明的一处新增文件

`scripts/check-links.mjs` 不在任务清单里，但 CI 第 (c) 项需要它（比引入第三方链接检查 Action 更稳，也能在本地跑）。

## 验证结果

| 项 | 结果 |
|---|---|
| 10 个示例 → 公开端点 `validate_dsl`（`style: true`，串行，间隔 1.6 秒） | 10 / 10 `valid: true`，错误 0，告警（含 info）0。`node scripts/sync-examples.mjs --validate` 可复现 |
| `node scripts/sync-examples.mjs --check` | 通过（14 个文件） |
| `actionlint .github/workflows/ci.yml` | 通过，无输出。检查 (b) 的脚本在本机跑过：`pinned: 2.3.0 latest: 2.3.0` |
| `node scripts/check-links.mjs` | 66 条相对链接，0 失效；人为放一个坏链接会失败（已试） |
| 中英 README | 结构逐段对应；数字只有 40、12 / 11 / 10 px、8 px、60 次 / 分钟、2.3.0，都来自 ALIGN_AUDIT |

### 线上 `render_diagram` 新参数验证（公开端点，8e 之后的服务端）

10 张预览图用 `theme: paper`、`colorMode: semantic`、`locale: en` 逐个渲染（串行，间隔 1.7 秒），另外用 state 示例做了 7 次对照：

- `theme: paper` 被接受，底色是 Paper 画布色 `#FAF8F5`；响应里的 `theme` 字段回报 `light`（规范名），与不传 `theme`、传 `light` 的输出逐字相同。`paper-dark` 回报 `dark`，底色 `#0F0E0D`。
- 非法主题名被拒：`Invalid option: expected one of "paper"|"paper-dark"|"light"|"dark"`，说明线上已是新的参数校验。
- `colorMode: literal` 与 `semantic` 对带字面颜色的旧示例输出不同，参数生效。
- `locale: zh-CN` 对纯英文内容输出与 `en` 相同，**无法用英文示例证明它生效**，只确认被接受。
- 每个响应都带 SVG 和服务端 PNG 预览。预览图的 PNG 不是用服务端的，而是把返回的 SVG 在本地用 Chromium（来自 animark-web 的 playwright，只读调用）以 deviceScaleFactor 2 光栅化，背景 `#FAF8F5`。gantt 很宽，PNG 为 4674×2280（342 KB）。

这一步算作 BACKLOG 里「合并后在线上做一次 MCP 端到端验证」中 `render_diagram` 的那部分；`MCP_STRICT_KEYS` 的线上开关仍未确认。

## 本地运行 `sync-examples --check`（不进 CI）

```bash
# 需要 Node.js 22.18+，并且 ../animark-web 是同级目录（或设置 ANIMARK_WEB_DIR）
node scripts/sync-examples.mjs --check      # 示例与 README 嵌入块是否等于生成物
node scripts/sync-examples.mjs --write      # 重新生成（animark-web 示例文件有未提交改动时会拒绝）
node scripts/sync-examples.mjs --validate   # 再用公开端点校验，串行，约 20 秒
```

**CI 的边界**：Action 只校验 PR 里改动的文件，`fail_on: warning` 能拦下错误和 `max-accent-colors`，拦不下字面颜色（`no-literal-color` 是 info）。字面颜色靠「示例 = 生成物」保证，也就是上面的 `--check`，需要在合并前本地跑。Action 的 push 触发没有意义，所以 (a) 只在 PR 上运行。

## 没做 / 待办

- Open VSX：未上架，文中只写 Marketplace，上架后再补；ROADMAP 里保留。
- embed 只写 1.1.0，CLI 只写 1.0.1；1.2.0 / 1.1.0 发布后再改（embed 1.2.0 会拒绝同源 `baseUrl`，是行为变更）。
- 兄弟仓库里的「AniMark」另开 chore；npm 包描述随下一次发布。
- `integrations/*` 里指向各仓库的 Issue 链接用 `/issues`（只有 mcp-server 的 `issues/new/choose` 是确认过的）。
- 机器上顺带装了 `actionlint`（`brew install actionlint`），仅为本次检查。

## 给 animark-web 清理 PR 的文档站修改建议

1. **MCP 额度表**（来自 19a 的 5.4，读的是代码，`MCP_STRICT_KEYS` 打开前不要写 401）：每分钟、固定 60 秒窗口；匿名 60 / IP（进程内计数，多实例下是每 IP 每实例）；Free 120；Pro 300；Team 600 × 付费席位；单个密钥防滥用熔断 3000；`/api/mcp/sync` 30 / 密钥。错误码：`anonymous_ip_limit`（429）、`plan_quota_exhausted`（429）、`abuse_limit`（429）、`account_suspended`（403）、`quota_unavailable`（503）。这是速率配额，不是 AI 积分。
2. 令牌菜单路径：头像 → API Token（API 令牌），或 `/settings/tokens`；服务条款里「Paid and eligible users」与代码不符（Free 也能签发）。
3. `docs/integrations.json` 里 VS Code、runner 还标 beta / coming，应改为 Marketplace 0.3.0、npm 1.0.1。
4. 文档站「六个工具」对桥正确，但公开端点另有 `sync_from_codebase`。
