# Animark

[English](README.md) · **简体中文**

用代码绘制图表，让结构动起来。

[![npm](https://img.shields.io/npm/v/@animark-org/mcp?label=%40animark-org%2Fmcp)](https://www.npmjs.com/package/@animark-org/mcp)

**[在线体验 Studio](https://www.animark.org/studio)** · [文档](https://www.animark.org/docs) · [问题反馈](https://github.com/animark-org/animark/issues/new/choose) · [讨论区](https://github.com/animark-org/animark/discussions) · [X @animark_org](https://x.com/animark_org)

![多可用区云架构图，连线上有流动的粒子](https://raw.githubusercontent.com/animark-org/animark/main/assets/readme/hero.gif)

> 本仓库是 Animark 的公开文档、示例与工单主页，不包含在线服务的源代码。

## 核心特性

- **40 种内置图表类型**：架构图、C4、时序图、流程图、状态图、ER、甘特图、鱼骨图、数据血缘、爆炸半径、链路追踪、Wardley 等。
- **自动布局**：你只描述节点和连线，Animark 负责摆放和走线。需要固定位置时，用 `@pin` 钉住节点。
- **可读的字号。** 100% 缩放下，节点与说明文字不小于 12px；连线标签和副标题为 11px，徽标为 10px。图会按画布缩放，屏上最小文字保持在 8px 以上。样式检查 `min-font-size` 会拒绝低于 10px 的显式 `fontSize`。
- **架构体检**：5 条静态 [`ARCH_*` 规则](docs/arch-lint-rules.md)，发现跨层直连数据库、循环依赖等风险。
- **MCP 协作**：[`@animark-org/mcp`](integrations/mcp/README.md) 通过 `npx` 启动，画图、校验、体检无需任何配置（`validate_dsl` 支持 `style`，返回样式告警）。请求有限流：不带 API 密钥时按 IP 计，带密钥时按账号计，见[额度表](https://www.animark.org/docs/integrations/mcp-server#云端端点额度-每分钟请求数)。
- **VS Code 扩展**：侧边实时预览、边写边诊断、导出 SVG / PNG。[在 Marketplace 获取](https://marketplace.visualstudio.com/items?itemName=animark-org.animark-vscode)。

## 效果

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/animark-org/animark/main/assets/readme/hero-dark.png">
  <img alt="同一张图的静态版本" src="https://raw.githubusercontent.com/animark-org/animark/main/assets/readme/hero-light.png">
</picture>

上面那张图的静态版本（Paper 浅色 / 深色，跟随你的系统主题）。源码：[hero.animark](assets/readme/hero.animark)。

![Animark Studio](https://raw.githubusercontent.com/animark-org/animark/main/assets/studio-overview.png)

## 快速上手

将以下代码粘贴到 [Studio](https://www.animark.org/studio)。这是内置的时序图示例（示例文本为英文），也可直接使用 [examples/workflows/sequence.animark](examples/workflows/sequence.animark)：

<!-- example:sequence:start -->
```animark
sequence
title Distributed Order Creation & Payment Sequence
description Synchronous and asynchronous interactions across the API gateway, order service and inventory service
version 3.0.0

actor User : Consumer
actor Gateway : API Gateway
actor OrderSvc : Order Service { current: true }
actor InvSvc : Inventory Service { shape: database, critical: true }

note sc1 : Scenario - Consumer starts checkout { targets: [User, OrderSvc] }

User -> Gateway : POST /checkout
Gateway -> OrderSvc : Forward with UID
OrderSvc -> InvSvc : gRPC: ReserveStock
InvSvc --> OrderSvc : Stock Reserved { current: true }

OrderSvc --> Gateway : Return Pay Token
Gateway --> User : Show Checkout

walkthrough {
  step "1. Checkout Request" : focus(User, Gateway, OrderSvc) { description: "The gateway authenticates the buyer and forwards the order to the order service." }
  step "2. Stock Reservation" : focus(OrderSvc, InvSvc) { description: "The order service reserves stock over gRPC before taking payment." }
  step "3. Pay Token" : focus(OrderSvc, Gateway, User) { description: "The order service returns a payment token and the gateway shows the checkout page." }
}
```
<!-- example:sequence:end -->

更多现成的图表见 [examples/](examples/README.md) 和[模板广场](https://www.animark.org/templates)。

## 接入 Claude Code / Cursor

Claude Code（项目内 `.mcp.json`）或 Cursor（`~/.cursor/mcp.json`）：

```json
{
  "mcpServers": {
    "animark": {
      "command": "npx",
      "args": ["-y", "@animark-org/mcp@latest"]
    }
  }
}
```

也可用安装器在项目中自动写入这两个文件：`npx @animark-org/mcp@latest init`。需要 Node.js 20 或更高版本。

开源的 MCP 桥接器位于 [animark-org/mcp-server](https://github.com/animark-org/mcp-server)，MCP 与客户端配置问题请提交到其 [Issue](https://github.com/animark-org/mcp-server/issues/new/choose)。

## 集成

| 集成 | 作用 | 安装 | 仓库 |
|---|---|---|---|
| **MCP server** | 让 AI 助手绘制、校验、体检和渲染图表 | `npx -y @animark-org/mcp@latest init` | [animark-org/mcp-server](https://github.com/animark-org/mcp-server) |
| **VS Code 扩展** | `.animark` 文件的实时预览、诊断与导出 | `code --install-extension animark-org.animark-vscode` | [animark-org/vscode-animark](https://github.com/animark-org/vscode-animark) |
| **GitHub Action** | 检查 PR 中的图表，并用可视化对比评论 | `uses: animark-org/github-action@v1` | [animark-org/github-action](https://github.com/animark-org/github-action) |
| **CLI** | 在 CI 中校验与体检，渲染 SVG / PNG，也可使用 Animark 云端（`--backend cloud`） | `npm install -g @animark-org/runner` | [animark-org/runner](https://github.com/animark-org/runner) |
| **Embed SDK** | 以 Web Component、React / Vue 组件或 Markdown 插件把图表放进你的页面或文档 | `npm install @animark-org/embed` | [animark-org/embed](https://github.com/animark-org/embed) |
| **Agent Skill** | 教编码 Agent 编写并检查 Animark 图表 | `npx skills add animark-org/mcp-server` | [animark-org/mcp-server](https://github.com/animark-org/mcp-server) |

各集成的简要页面与链接：[integrations/](integrations/mcp/README.md)。

## 仓库内容

| 路径 | 内容 |
|---|---|
| [docs/quickstart.md](docs/quickstart.md) | 快速上手（英文） |
| [docs/arch-lint-rules.md](docs/arch-lint-rules.md) | 架构体检规则（英文） |
| [examples/](examples/README.md) | 可直接使用的 `.animark` 示例与预览图 |
| [integrations/](integrations/mcp/README.md) | 各集成的安装入口 |
| [ROADMAP.md](ROADMAP.md) · [CHANGELOG.md](CHANGELOG.md) | 路线图与版本记录 |

## 安全与许可

安全漏洞请私下报告，见 [SECURITY.md](SECURITY.md)。示例与文档采用 [CC BY 4.0](LICENSE) 许可。
