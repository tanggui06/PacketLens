# 1. 项目概述（Project Overview）

## 1.1 项目名称

**PacketLens · 网络协议可视化实验室**

## 1.2 项目定位

PacketLens 是一个面向计算机网络学习者的交互式网络协议可视化实验室。

项目以网络通信过程为核心，通过动态网络拓扑、时序图、数据包检查器等可视化方式，将抽象的网络协议、数据传输过程和协议交互机制转化为直观、可操作、可观察的学习体验。

项目参考 [Protocol Explorer Alpha](https://protocol-explorer-alpha.vercel.app/) 的交互设计与可视化思路，但不直接复制其源代码，而是独立设计、实现和组织项目架构。

## 1.3 项目目标

构建一个可以在线访问、支持离线演示、具有良好交互体验的网络协议学习平台。

核心目标：

1. **协议可视化**：动态展示网络协议的工作过程、数据传输路径及协议交互关系。
2. **交互式学习**：支持播放、暂停、前进、后退、重播和播放速度调整。
3. **多视图展示**：通过网络拓扑视图和时序图视图，从不同角度呈现网络通信过程。
4. **数据包解析**：展示数据包的十六进制内容、协议字段及各协议层之间的封装关系。
5. **协议知识学习**：为每个协议提供过程说明、关键知识点和对应的通信数据。
6. **可扩展架构**：采用模块化设计，方便后续增加协议、动画场景、数据包解析器和真实抓包分析功能。

## 1.4 本期实现范围

第一期重点实现以下六种协议：

| 协议 | 主要学习内容 |
|---|---|
| DNS | 域名解析与查询响应 |
| TCP | 三次握手、数据传输、四次挥手 |
| TLS | TLS 握手与安全连接建立 |
| HTTP/1.1 | 请求与响应机制 |
| HTTP/2 | 二进制分帧与多路复用 |
| HTTP/3 | QUIC 与基于 UDP 的 HTTP 通信 |

核心功能模块：

- 课程目录与课程详情
- 网络拓扑可视化引擎
- 时序图可视化引擎
- 时间轴与动画播放引擎
- 数据包检查器与协议字段解析器
- 多协议层数据封装展示
- 中英文语言切换
- 主题切换与响应式布局
- 学习进度本地保存

真实 PCAP 抓包文件导入与分析属于后续扩展，不作为第一期核心开发的前置条件。

## 1.5 设计原则

1. **准确性优先**：协议行为、通信顺序、数据包字段必须符合实际协议规范，不能为了视觉效果牺牲技术准确性。
2. **数据与表现分离**：课程内容、通信步骤、数据包信息与可视化渲染逻辑相互独立。
3. **模块化设计**：各功能引擎职责清晰，避免形成难以维护的单体代码。
4. **交互状态统一**：时间轴、网络拓扑、时序图和数据包检查器共享一致的课程状态。
5. **渐进式开发**：先完成基础架构和核心交互，再逐步扩展协议内容与高级功能。
6. **独立实现**：参考外部项目的产品思路与交互体验，自主编写代码并核查素材授权。
7. **可验证性**：每个功能模块都必须具备明确的验收标准，并通过自动化测试和人工操作验证。

## 1.6 项目性质

本项目是一个以计算机网络知识学习和前端可视化技术实践为核心的个人开发项目。

项目不仅关注最终产品的可用性，也关注开发过程中的工程规范、代码质量、架构设计、技术理解和可维护性。

开发过程中使用 AI 编程工具辅助需求分析、方案设计、代码实现和测试，但所有关键技术决策、核心实现和验收结果均需要经过人工审查与验证。

# 2. 基线文档与效力

## 2.1 效力顺序

1. 本文件 `claude.md`：需求合同，最高约束。
2. 用户在当前项目中明确确认的决策。
3. `docs/baseline/01-development-baseline.md`：v0.2 已冻结的执行基线。
4. `docs/baseline/00-consistency-audit.md`：来源裁决、冲突与假设记录。
5. `docs/research/01-04` 系列文档与截图：参考站证据和设计输入，不构成 PacketLens 需求。

低效力来源与高效力来源冲突时，以高效力来源为准；无法判定时停止实现并请求人工确认。不得用参考站行为或研究文档扩大首期范围。

## 2.2 冻结基线

- 执行基线：[docs/baseline/01-development-baseline.md](docs/baseline/01-development-baseline.md)（v0.2，2026-12-07 冻结）。
- 来源裁决：[docs/baseline/00-consistency-audit.md](docs/baseline/00-consistency-audit.md)。
- 详细规则保留在 `docs/`，本文件只做索引与执行约束，不复制全文。
- 修改基线、P0/P1/P2、数据模型、验收标准或技术选型，必须经过人工确认并更新版本与审计记录。

# 3. 首期范围约束

第一期只实现 6 个协议：DNS、TCP、TLS、HTTP/1.1、HTTP/2、HTTP/3。核心范围以 §1.4 和基线 §3 为准，包括课程/概览/步骤、拓扑、时序、时间轴播放、数据包表格/检查器/字段/hex/封装、zh/en、主题、响应式、本地进度、离线演示、基础无障碍与基础减少动效。

首期不做或不承诺：

- 参考站的 39 协议与 22 语言；
- 账号、云同步、排行榜、直播课堂；
- 后端、SSR、CMS、AI 问答；
- 复制参考站源码、SVG、文案、字体或品牌元素；
- 完整 WCAG 2.2 AA 审计（P1）；
- 全屏（P2）；
- 真实 PCAP 导入分析（后续扩展，不是首期前置条件，也不是已承诺的 Phase 2 交付）。

P0/P1/P2 与验收矩阵以基线 §3、§14 为准，不得擅自升降级或把 P1/P2 当作首期阻塞项。

# 4. 技术栈约束

## 4.1 已确定技术（不得擅自更换）

| 关注点 | 约束 |
|---|---|
| 框架/构建 | React + TypeScript strict + Vite；静态 SPA |
| 路由 | React Router |
| 状态 | Zustand，按 playback / preferences / progress / UI 分 slice |
| 数据校验 | Zod；类型从 schema 推导；提供 `npm run validate:data` |
| 样式 | CSS Modules + CSS 变量 + `data-theme` |
| i18n | i18next + react-i18next，仅 zh/en |
| 可视化/动画 | 原生 SVG + rAF 播放时钟；WAAPI/CSS 仅用于 UI 动效 |
| 测试 | Vitest + React Testing Library + Playwright + axe-core |
| 离线 | `vite-plugin-pwa` / Workbox |
| 质量 | ESLint + Prettier + `tsc --noEmit` |

依赖版本在 C0 脚手架初始化时锁定并写入 lockfile；不擅自升级或替换。版本选择以初始化时的稳定版为准。

## 4.2 禁止事项

- 不引入 UI 组件库作为视觉基座。
- 不引入 GSAP、Framer Motion 等动画编排库驱动核心时间轴；核心时间轴必须可确定性 seek / pause / replay。
- 不引入后端、SSR、CMS 或首期运行时 API 依赖；所有协议数据静态打包。
- 不复制参考站源代码、SVG 资产、文案、字体或品牌元素。
- 新增依赖必须说明用途、体积与许可证，并记录到 `CREDITS.md`；未经人工确认不得新增或替换关键依赖。

# 5. 目录与模块职责

按基线 §8 执行。目录结构：

```text
src/
  app/            # providers, router, layout, error boundary
  routes/         # 页面组合
  domain/         # 纯类型、Zod schema、ID、不变量
  data/           # 6 协议场景数据（无 JSX、无硬编码文案）
  engines/
    playback/     # 纯播放状态机 + 时钟适配
    topology/     # 节点/链路布局与位置派生
    sequence/     # 参与者/时间轴/消息布局
    dissect/      # 层/字段/字节解析与 hex 映射
  features/
    catalog/
    protocol-overview/
    timeline/
    topology-view/
    sequence-view/
    packet-table/
    inspector/
    encapsulation/
    progress/
  components/     # 通用 UI 原语
  i18n/           # 配置 + zh/en 资源
  styles/         # tokens、主题、全局样式
  lib/            # storage、格式化、平台工具
tests/
  unit/
  e2e/
scripts/
  validate-data.ts
```

职责与边界：

- `domain`、`data`、`engines` 不导入 React、CSS 或 feature 代码。
- `data` 只放协议场景数据，不写 JSX，不硬编码中英文文案，只引用翻译键。
- `features` 负责渲染与交互组合；渲染器不写协议分支，协议差异由注册表/数据驱动。
- 时间轴是播放唯一事实源；拓扑、时序、表格、检查器读取同一组派生状态。
- 十六进制、字段高亮、层高亮由 `bytes + offsets` 派生，不另存可能漂移的 hex。

以上为执行目录；调整模块边界或新增目录需人工确认。

# 6. 代码规范与测试要求

## 6.1 代码规范

- TypeScript strict 必须开启；ESLint + Prettier 通过。
- 遵循数据与表现分离；协议数据、解析器、渲染器职责不混。
- 时间轴边界、包归属、层覆盖、字段偏移、hex 派生遵守基线 §9 的不变量。
- 加密、压缩或未知区域标为 opaque，不得伪造明文字段；教学示例值必须标 `example`。
- 协议字段必须有 `specRef`；协议行为、顺序和字段值必须能追溯到 RFC。
- 不写与当前任务无关的重构；不删除既有代码，除非确认是本任务产生的孤儿代码。

## 6.2 测试要求

- 测试层级：数据校验、单元、组件、E2E、视觉、可访问性、目标浏览器，详见基线 §14.1。
- 每个 P0 项必须映射到自动化测试或明确的人工检查项；P0-01…P0-21 全部有结果才算完成。
- 6 协议均需 golden fixtures 与 RFC 人工复核记录；不得用动画效果替代协议正确性。
- 提交前至少通过：`npm run validate:data`、`tsc --noEmit`、lint、unit、相关 E2E、build。
- 任一检查失败时不得提交；不得用跳过测试、放宽断言或删除用例来“通过”。

# 7. 开发工作流

每个任务按以下顺序执行，不得跳步：

1. **Plan**：阅读本文件、基线相关章节和现有代码；明确范围、涉及文件、验收方法与不做什么。多步骤任务先给出计划。
2. **Implement**：只做计划内的最小改动；不擅自扩大范围、不新增未确认依赖、不改技术栈。
3. **Test**：运行与改动相关的数据校验、类型检查、lint、单元/组件/E2E；记录结果与失败项。
4. **Review**：自查 diff；核心实现、协议数据、数据模型、架构边界和验收结果必须经人工审查。
5. **Commit**：测试与审查通过后提交；提交信息说明范围与验证结果；不混入无关文件；未经明确授权不 push。

## 7.1 需求与基线变更

新增/删除需求、改变 P0/P1/P2、改变数据模型/技术栈/目录边界/验收标准，必须先停止实现，说明影响与替代方案，取得人工确认，并更新基线版本与审计记录。不得在实现中静默变更。

## 7.2 安全与仓库约束

- 不提交密钥、凭据、本地配置或临时产物。
- 不修改与当前任务无关的文件。
- 不自动 push、不修改远程历史；需要时先获得明确授权。

# 8. 项目阶段

总体阶段如下；阶段 3 起的具体里程碑以基线 §15.2 的 C0–C5 为准。

| 阶段 | 内容 | 当前状态/出口 |
|---|---|---|
| 0 项目初始化与规范建立 | 明确边界、技术栈、本文件、Git、项目目录 | 已完成：规范、Git、技能治理与阶段 0 收尾；目录与脚手架在阶段 3 完成 |
| 1 参考项目逆向分析 | 页面、组件、交互、动画、数据结构、视觉规范 | 已完成，见 `docs/research/01-04` |
| 2 架构与实施计划 | 数据模型、模块职责、开发顺序、验收标准 | 已完成，基线 v0.2 已冻结 |
| 3 基础工程 | Vite/React/TS 初始化、路由、状态、SVG 渲染环境、测试与 lint | C0 已完成：build/typecheck/lint/test/validate:data 通过 |
| 4 核心功能分模块开发 | 数据层 → 播放引擎 → 表格 → 拓扑 → 时序 → 检查器/封装 → 进度 | C0–C5 完成：六协议、双语、主题、响应式、PWA、搜索/快捷键/深链接 |
| 5 功能审查与测试 | 代码审查、浏览器测试、协议数据验证、性能测试 | P0-01…P0-21 全部通过，项目负责人 2026-12-08 签字 |
| 6 优化与扩展 | P1 增强（搜索/快捷键/深链接/专注模式/复杂动效优化）；PCAP 仅候选评估 | 每项独立验收；不阻塞首期 |
| 7 部署与项目验收 | 静态构建、SPA rewrite、演示与文档复盘 | 部署目标：阿里云 ECS + Nginx，见 `docs/deployment.md`；待执行上线验收 |

# 9. 技能治理

- 规范入口：[docs/governance/skills-policy.md](docs/governance/skills-policy.md)；验收记录：[docs/governance/skills-verification.md](docs/governance/skills-verification.md)；阶段 0 收尾：[docs/governance/stage-0-closeout.md](docs/governance/stage-0-closeout.md)。
- 技能只能辅助执行，不得覆盖 §2 的效力顺序、§3 的首期范围、§4 的技术栈、§5 的目录边界或 §7 的工作流。
- 技能与 `claude.md` 冲突时，以 `claude.md` 为准；跳过冲突步骤并在任务记录中注明依据。
- 禁止由技能自行决定或执行：新增/替换依赖、改技术栈、改目录边界、改数据模型、改 P0/P1/P2、改验收标准、扩大首期范围、自动 push/merge、自动安装、读取密钥或会话记录。
- 项目默认自动加载：`core-typescript`、`test-quality`。
- 仅手动调用：`accessibility`（P1 审计）、`architecture-and-design`、`react`、`frontend-design`、`update-config`。
- 允许辅助：Superpowers 的 `verification-before-completion`、`systematic-debugging`、`receiving-code-review`、`requesting-code-review`、`finishing-a-development-branch`、`dispatching-parallel-agents`、`using-superpowers`。
- 禁用：`webapp-testing`、`find-skills`、`skill-creator`、`plugin-authoring`、`fewer-permission-prompts`、`obsidian:*`，以及 Superpowers 的 `brainstorming`、`test-driven-development`、`writing-plans`、`executing-plans`、`subagent-driven-development`、`using-git-worktrees`、`writing-skills`、`diagnosing-superpowers`。
- `.claude/settings.json` 的 PreToolUse Hook 保护 `claude.md`、`docs/baseline/`、`docs/governance/`、`.claude/settings.json`、Hook 脚本与测试、`skills-lock.json`；Hook 覆盖 `Skill`、`Edit`、`Write`、`MultiEdit`、`NotebookEdit`，不覆盖 `Bash`。Hook 失败关闭，不得作为绕过治理的理由。
- 技能安装产物 `.claude/skills/` 与本地 `settings.local.json` 不入 Git；`skills-lock.json`、`.claude/settings.json`、`docs/governance/plugin-lock.json` 入库。
- 技能治理变更必须按 §7.1 人工确认，并更新 `docs/governance/` 的版本与验证记录。
