# Animark

[English](README.md) · **简体中文**

用代码绘制图表，让结构动起来。

[![npm](https://img.shields.io/npm/v/@animark-org/mcp?label=%40animark-org%2Fmcp)](https://www.npmjs.com/package/@animark-org/mcp)

**[在线体验 Studio](https://www.animark.org/studio)** · [问题反馈](https://github.com/animark-org/animark/issues/new/choose) · [讨论区](https://github.com/animark-org/animark/discussions)

![Animark Studio](assets/studio-overview.png)

> 本仓库是 Animark 的公开文档、示例与工单主页，不包含在线服务的源代码。

## 核心特性

- **40 种内置图表类型**：架构图、C4、时序图、流程图、状态图、ER、甘特图、鱼骨图、数据血缘、爆炸半径、链路追踪、Wardley 等。
- **确定性双阶段布局**：先放置节点，再路由连线，相同文本得到相同画面。
- **高可读排版**：所有图表共用 `TypeScale` 字号阶梯，完整显示时正文与标签不低于 12px。
- **架构体检**：5 条静态 [`ARCH_*` 规则](docs/arch-lint-rules.md)，发现跨层直连数据库、循环依赖等风险。
- **MCP 协作**：[`@animark-org/mcp`](integrations/mcp/README.md) 通过 `npx` 启动，画图、校验、体检无需任何配置。
- **VS Code 扩展**：实时预览，代码与画布[双向高亮](integrations/vscode/README.md)。

## 快速上手

将以下代码粘贴到 [Studio](https://www.animark.org/studio)：

```animark
flowchart
title 订单结算

node submit : 提交订单 { shape: pill }
node stock : 库存充足? { shape: diamond }
node pay : 发起扣款 { current: true }
node sold_out : 提示售罄

submit -> stock
stock -> pay : 是 { particles: true }
stock -> sold_out : 否 { style: dotted }
```

## 接入 Claude Code / Cursor

Claude Code（项目内 `.mcp.json`）或 Cursor（`~/.cursor/mcp.json`）：

```json
{
  "mcpServers": {
    "animark": {
      "command": "npx",
      "args": ["-y", "@animark-org/mcp@2.0.0"]
    }
  }
}
```

也可用安装器在项目中自动写入这两个文件：`npx @animark-org/mcp@2.0.0 init`。需要 Node.js 20 或更高版本。

开源的 MCP 桥接器位于 [animark-org/mcp-server](https://github.com/animark-org/mcp-server)，MCP 与客户端配置问题请提交到其 [Issue](https://github.com/animark-org/mcp-server/issues/new/choose)。

## 仓库内容

| 路径 | 内容 |
|---|---|
| [docs/quickstart.md](docs/quickstart.md) | 快速上手（英文） |
| [docs/arch-lint-rules.md](docs/arch-lint-rules.md) | 架构体检规则（英文） |
| [examples/](examples/README.md) | 可直接使用的 `.animark` 示例 |
| [integrations/](integrations/mcp/README.md) | MCP Server 与 VS Code 扩展 |
| [ROADMAP.md](ROADMAP.md) · [CHANGELOG.md](CHANGELOG.md) | 路线图与版本记录 |

## 安全与许可

安全漏洞请私下报告，见 [SECURITY.md](SECURITY.md)。示例与文档采用 [CC BY 4.0](LICENSE) 许可。
