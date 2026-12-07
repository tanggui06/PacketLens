# 01 · PacketLens 最终开发基线

> 版本：v0.2（已冻结，2026-12-07）  
> 日期：2026-12-07  
> 需求合同：`claude.md`  
> 一致性审计：[00-consistency-audit.md](00-consistency-audit.md)  
> 研究依据：[01 参考站概览](../research/01-reference-overview.md)、[02 页面结构](../research/02-page-structure.md)、[03 视觉与交互](../research/03-visual-design-and-interaction.md)、[04 功能映射](../research/04-feature-mapping.md)

## 1. 文档控制与来源

### 1.1 效力

- `claude.md` 仍是最高需求来源；本基线负责把需求操作化，不替换 `claude.md`。
- 本基线与 `claude.md` 冲突时，以 `claude.md` 为准，并回到 `00-consistency-audit.md` 记录裁决。
- 本基线与参考站研究冲突时，以本基线和 `claude.md` 为准；研究只作为证据与设计输入。

### 1.2 来源层级

| 层级 | 来源 | 用途 |
|---|---|---|
| L1 | `claude.md` | 需求合同 |
| L2 | 用户决策 | 当前项目；React + TS + Vite；旧项目排除 |
| L3 | `docs/research/01-04` | 参考站事实、交互模式、视觉校准 |
| L4 | 本文 | 开发执行基线 |

### 1.3 明确排除

- 当前项目内没有独立技术书；唯一需求文件是 `claude.md`。
- 旧项目的需求/技术书文档（不在当前仓库内）不读取、不引用、不混入。
- 不复制参考站源码、SVG 资产、文案、字体或品牌元素。

### 1.4 冻结说明

v0.2 冻结范围：**范围、优先级、技术基线、架构、数据模型、协议内容门槛、P0 验收标准**。

已确认的后续执行决定（不构成未决需求）：

- A-02：部署平台在部署时确定，基线只要求静态构建 + SPA rewrite。
- A-06：视觉令牌数值在原型（C1 DNS 纵向切片）后评审定稿；暖纸 + 深海蓝方向已冻结。

## 2. 执行摘要

PacketLens 是一个 **6 协议、单屏工作台式的网络协议可视化实验室**。第一期以“协议 → 步骤 → 播放 → 数据包 → 字段”为核心学习闭环：

- 左侧课程目录；中间网络拓扑/时序图；右侧协议概览/步骤详情；底部数据包流。
- 时间轴是唯一事实源；拓扑、时序、表格、检查器共享同一 `currentTime / currentStep / currentPacket`。
- 6 协议：DNS、TCP、TLS、HTTP/1.1、HTTP/2、HTTP/3。
- 中英文、浅/深主题、响应式、本地进度、离线演示。
- 技术栈：React + TypeScript + Vite；静态 SPA；无第一期后端。

关键差异：参考站没有独立 HTTP/2 条目，PacketLens 必须按 RFC 补齐 HTTP/2 与 HTTP/3；参考站 390px 横向溢出，PacketLens 必须做到无页面级横向滚动；参考站无深链接，PacketLens 在 P1 增加可分享位置。

## 3. 范围与非目标

### 3.1 第一期范围（P0）

| 类别 | 内容 |
|---|---|
| 协议 | DNS、TCP、TLS、HTTP/1.1、HTTP/2、HTTP/3 |
| 课程 | 目录、协议概览、步骤列表、步骤详情、进度 |
| 可视化 | 网络拓扑、时序图、双视图共享时间轴 |
| 播放 | 播放/暂停/前进/后退/重播/重置/速度 0.5×–2× |
| 数据包 | 表格、检查器、层堆叠、字段解析、十六进制、封装视图 |
| 界面 | zh/en、暖纸/深海蓝双主题、响应式、离线演示、基础减少动效 |
| 质量 | RFC 依据、数据校验、单元/E2E/视觉/离线测试、基础无障碍、人工协议复核 |

协议分组：应用 = DNS、HTTP/1.1、HTTP/2、HTTP/3；传输 = TCP；安全 = TLS。目录顺序：应用 → 传输 → 安全；默认 DNS（应用组首位，A-01）。

### 3.2 P1（P0 稳定后，不阻塞首期交付）

P1 可裁剪，不影响 P0 验收与首期交付。

- 命令面板搜索（协议 + 步骤 + 字段）。
- 快捷键体系与帮助面板。
- 侧栏折叠与持久化（FR-14）。
- 深链接/可分享步骤。
- 专注模式（隐藏面板）。
- 进度汇总/继续学习入口（FR-16）。
- OSI 层指示器（FR-15，可选）。
- 复杂动效优化（基础减少动效为 P0）。
- 完整 WCAG 2.2 AA 审计。

### 3.3 P2 / OUT

| 项 | 结论 |
|---|---|
| 全屏模式 | P2 |
| N/P 快速切换协议 | P2 |
| PCAP 导入与分析 | 后续扩展；非第一期前置条件，也不是已承诺的 Phase 2 交付 |
| 参考站 39 协议 | OUT |
| 22 语言 | OUT；仅 zh/en |
| 账号、云同步、排行榜、直播课堂 | OUT |
| 后端、SSR、CMS、AI 问答 | OUT |
| 复制参考站资产/源码/文案 | 禁止 |

## 4. 产品模型与用户旅程

### 4.1 工作台

```text
┌────────────────────────────────────────────────────────────┐
│ 顶栏：品牌 / 课程菜单 / 搜索 / 视图切换 / 语言 / 主题 / 进度 │
├──────────────┬──────────────────────────┬──────────────────┤
│ 课程目录      │ 网络拓扑 或 时序图        │ 协议概览/步骤详情 │
│ 6 协议+步骤   │ （共享时间轴）            │ 关键字段/说明     │
├──────────────┴──────────────────────────┴──────────────────┤
│ 数据包流：图例 / 播放控制 / 数据包表格                       │
└────────────────────────────────────────────────────────────┘
```

### 4.2 用户旅程

| ID | 旅程 | 关键步骤 | 验收 |
|---|---|---|---|
| J-01 | 首次学习 | 默认 DNS → 播放 → 当前包高亮 → 点击包 → 检查器 | 3 分钟内完成一次协议→步骤→包→字段闭环 |
| J-02 | 协议发现 | 打开目录 → 选协议 → 看概览 → 展开步骤 | 2 次点击内到达任一步骤 |
| J-03 | 步骤学习 | 点步骤 → 时间轴定位 → 步骤详情 → 播放/单步 | 详情、时间轴、表格一致 |
| J-04 | 双视图 | 网络 ↔ 时序切换 | 时间/步骤/当前包不丢失 |
| J-05 | 恢复进度 | 刷新/重开浏览器 → 回到上次协议/步骤 | 进度与偏好恢复 |
| J-06 | 语言/主题 | 切换 zh/en、浅/深 | 文案完整、颜色/对比度正确 |

## 5. 功能需求（FR）

| ID | 功能 | 优先级 | 验收摘要 |
|---|---|---|---|
| FR-01 | 课程目录与协议概览 | P0 | 6 协议可见；概览字段来自数据；切换无残留；zh/en 完整 |
| FR-02 | 步骤列表与步骤详情 | P0 | 步骤数与数据一致；点击步骤定位时间轴；详情正确；可返回概览 |
| FR-03 | 网络拓扑视图 | P0 | 6 协议场景节点/链路正确；当前路径/设备高亮；响应式缩放 |
| FR-04 | 时序图视图 | P0 | 参与者/时间轴/消息来自数据；与拓扑共享时间轴；当前消息高亮 |
| FR-05 | 时间轴与播放 | P0 | 播放/暂停/按包前进后退/重播/重置/速度；状态机可测；跨视图同步 |
| FR-06 | 数据包表格 | P0 | 7 列；按到达时间逐条出现；当前行高亮；点击行 seek 到该包 arriveMs 并打开检查器 |
| FR-07 | 检查器与字段解析 | P0 | 层堆叠、字段、Hex、封装；层字节和=包长；字段偏移正确 |
| FR-08 | 学习进度 | P0 | 每协议 seen/completed；刷新恢复；可重置；损坏回退 |
| FR-09 | 命令面板搜索 | P1 | 协议/步骤/字段搜索；中英文；键盘导航；回车跳转 |
| FR-10 | 快捷键体系 | P1 | Space/←/→/S/1–9 等；输入框聚焦不误触；帮助一致 |
| FR-11 | 深链接 | P1 | `/protocol/:id/step/:index` 可还原协议/步骤/视图 |
| FR-12 | 专注模式 | P1 | 隐藏侧栏/面板；不破坏时间轴；可恢复 |
| FR-13 | 全屏 | P2 | 可进入/退出；不破坏状态 |
| FR-14 | 侧栏折叠与持久化 | P1 | 桌面折叠/移动抽屉；刷新保持；键盘 L |
| FR-15 | OSI 层指示器 | P1 | 1–7 层；当前协议层高亮；zh/en |
| FR-16 | 进度汇总/继续学习 | P1 | 已完成/进行中/总数；继续上次位置 |

### 5.1 FR 与需求映射

| `claude.md` | FR |
|---|---|
| G-00 | NFR-07 |
| G-01 / M-02 / M-03 | FR-03、FR-04 |
| G-02 / M-04 | FR-05 |
| G-03 | FR-03、FR-04 |
| G-04 / M-05 / M-06 | FR-06、FR-07 |
| G-05 / M-01 | FR-01、FR-02 |
| G-06 | §8 协议注册表、§9 数据模型 |
| M-07 | NFR-05 |
| M-08 | NFR-06 |
| M-09 | FR-08、NFR-08 |

## 6. 非功能需求（NFR）

| ID | 要求 | 可测标准 |
|---|---|---|
| NFR-01 | 协议准确性 | 6 协议有 RFC 依据、golden fixtures、人工复核记录；字段/长度/偏移校验通过 |
| NFR-02 | 数据/表现分离 | `domain/data/engines` 不依赖 React；协议数据无 JSX/无硬编码文案 |
| NFR-03 | 模块化 | 协议、场景、解析器通过注册表扩展；新增协议不改核心引擎 |
| NFR-04 | 状态统一 | 拓扑/时序/表格/检查器读取同一时间轴 selectors；E2E 断言一致 |
| NFR-05 | 中英文 | 所有学习者可见文案有 zh/en；翻译键完整性测试通过；无 raw key |
| NFR-06 | 主题与响应式 | 浅/深主题；360/390/768/1280 无页面级横向滚动；对比度达标（正文 ≥4.5:1，非文本 ≥3:1） |
| NFR-07 | 在线访问与离线演示 | 静态部署可在线访问；首次成功加载后，断网重载可完成核心学习闭环 |
| NFR-08 | 进度持久化 | `packetlens:*` 版本化 schema；刷新恢复；迁移/损坏回退策略明确；可重置 |
| NFR-09 | 可访问性 | landmark、tablist、dialog 焦点陷阱、键盘核心闭环、`aria-live`；基础减少动效为 P0，复杂优化 P1 |
| NFR-10 | 性能 | 首屏 JS ≤250KB gzip；LCP <2.5s；动画 60fps（目标值，后续在目标设备实测校准） |
| NFR-11 | 浏览器 | 最近两个大版本 Chrome/Edge/Firefox/Safari + iOS Safari |
| NFR-12 | 独立实现/授权 | 原创 SVG/文案/令牌；`CREDITS.md` 记录第三方资产与许可证 |
| NFR-13 | 可维护/可验证 | typecheck、lint、数据校验、unit、E2E、build 全部通过 |

## 7. 技术基线

### 7.1 选型

| 关注点 | 方案 | 说明 |
|---|---|---|
| 框架/构建 | React（当前稳定版）+ TypeScript strict + Vite | 静态 SPA；初始化时锁定版本 |
| 路由 | React Router | P0 `/`、`/protocol/:id`；P1 步骤深链接 |
| 状态 | Zustand | playback / preferences / progress / UI 分 slice |
| 数据校验 | Zod | 类型从 schema 推导；`npm run validate:data` |
| 样式 | CSS Modules + CSS 变量 + `data-theme` | 精确控制发丝线/主题；避免工具类噪音 |
| i18n | i18next + react-i18next | zh/en；翻译键完整性测试 |
| 动画 | 原生 SVG + rAF 播放时钟 + WAAPI/CSS（UI） | 核心时间轴不用 GSAP/Framer Motion |
| 测试 | Vitest + React Testing Library + Playwright + axe-core | 状态机/解析器/同步/E2E/可访问性 |
| 离线 | `vite-plugin-pwa` / Workbox | 预缓存 app shell、字体、SVG、协议数据 |
| 部署 | 静态构建 + SPA rewrite | 部署时确定托管平台（Vercel/Cloudflare Pages 等） |
| 质量 | ESLint + Prettier + `tsc --noEmit` | CI 门禁 |

### 7.2 依赖原则

- 不引入 UI 组件库作为视觉基座；避免与自有令牌冲突。
- 不引入动画编排库驱动核心时间轴；时间轴必须可确定性 seek/pause/replay。
- 不引入后端；第一期所有数据静态打包。
- 新增依赖必须说明用途、体积与许可证，并记录到 `CREDITS.md`。

## 8. 架构与目录边界

### 8.1 分层

```text
app shell / routes
  ↓
features（catalog, topology-view, sequence-view, timeline, packet-table,
          inspector, encapsulation, progress）
  ↓
engines（playback, topology layout, sequence layout, dissect）
  ↓
domain（types, schemas, invariants） + data（protocol scenarios）
  ↓
lib（storage, i18n, formatting, platform）
```

### 8.2 目录建议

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

### 8.3 边界规则

- `domain`、`data`、`engines` 不导入 React、CSS、feature 代码。
- 协议数据不包含 JSX 与硬编码中文/英文；只引用翻译键。
- 渲染器不写协议分支；协议注册表提供数据、场景、解码器、时间轴。
- 未来的 PCAP 导入实现同一 `PacketSource` 契约，不绕过时间轴/数据模型。
- 时间轴高频更新不整树重渲染：离散状态进 Zustand，逐帧位置通过 ref/SVG 属性更新。

### 8.4 协议注册表

```ts
interface ProtocolDefinition {
  id: string;
  group: 'application' | 'transport' | 'security';
  nameKey: string;
  summaryKey: string;
  osiLayer: 3 | 4 | 6 | 7;
  facts: Fact[];
  scene: Scene;
  decoderId: string; // 解析器注册表中的解码器 ID
  timeline: Timeline;
}
```

新增协议只需新增数据 + 解码器 + 场景配置，不改 `playback/topology/sequence` 核心。

## 9. 数据与时间轴模型

### 9.1 关系与基数

```text
Timeline 1 ── N Step
Step     1 ── N Packet        （Packet.stepId 为权威归属）
Packet   1 ── N Layer         （有序，外层 → 内层）
Layer    1 ── N Field         （有序；Field 可含 children）
Field    1 ── N Field         （children，可选；父/子范围包含）
Packet   1 ── 1 byte[]        （hex 由字节派生，不单独存储）
Scene    1 ── N Node / Link   （Packet 引用 Node ID）
```

### 9.2 类型定义（设计伪代码）

```ts
type Id = string;

interface Fact {
  labelKey: string;
  value?: string;     // 数字/缩写/规范值，不翻译（如 "TCP"、"RFC 9110"）
  valueKey?: string;  // 需要翻译的短语；与 value 二选一
}

interface Scene {
  nodes: SceneNode[];
  links: SceneLink[];
}

interface SceneNode {
  id: Id;
  labelKey: string;
  address?: string;
  position: { x: number; y: number }; // 设计坐标，非屏幕坐标
  visibleDuringSteps?: number[];
}

interface SceneLink {
  id: Id;
  fromNodeId: Id;
  toNodeId: Id;
  kind: 'wired' | 'wireless' | 'logical';
}

interface Timeline {
  durationMs: number;
  steps: Step[];
  packets: Packet[];
}

interface Step {
  id: Id;
  index: number;
  titleKey: string;
  subtitleKey?: string;
  descriptionKey: string;
  startMs: number; // inclusive
  endMs: number;   // exclusive
  notes?: Note[];
}

interface Note {
  atMs: number;
  textKey: string;
  nodeId?: Id;
}

interface Packet {
  id: Id;
  stepId: Id;
  srcNodeId: Id;
  dstNodeId: Id;
  sendMs: number;
  arriveMs: number;
  protocolLabel: string; // 'DNS' | 'TCP' | 'TLSv1.3' | 'HTTP/2' ...
  infoKey: string;       // 表格“信息”列
  bytes: number[];       // 0..255，长度 = 最后一层 endByte
  layers: Layer[];
}

interface Layer {
  id: Id;
  protocol: string;      // 'Ethernet II' | 'IPv4' | 'UDP' | 'DNS' ...
  startByte: number;     // inclusive
  endByte: number;       // exclusive
  opaque?: boolean;      // 加密/不可解码
  fields: Field[];       // opaque 时允许为空或仅元数据
}

interface Field {
  id: Id;
  nameKey: string;
  descriptionKey: string;
  bitOffset: number;     // 相对所属层起点，MSB-first
  bitLength: number;
  raw: number | string;  // 规范值
  display: string;       // 教学显示值（可由 raw 派生）
  example?: boolean;     // 示例值标记
  specRef: string;       // RFC/IEEE 章节
  children?: Field[];    // 分组字段（如 Flags 字节内的位）
}

interface PlaybackState {
  virtualTimeMs: number;
  status: 'idle' | 'playing' | 'paused' | 'ended';
  speed: 0.5 | 1 | 1.5 | 2;
  inspectorOpen: boolean;
  activeStepId: Id | null;
}
```

### 9.3 时间不变量

- `steps` 按 `startMs` 升序；`steps[0].startMs = 0`；`steps[i].endMs = steps[i+1].startMs`；最后一步 `endMs = durationMs`。无重叠、无空洞。
- 每个 `packet.stepId` 必须存在；`0 ≤ sendMs ≤ arriveMs ≤ durationMs`；包的发送与到达都必须落在所属步骤的**闭区间** `[startMs, endMs]` 内。到达恰在 `endMs` 时归属该步骤（例如响应在步骤边界到达）；但 `currentStep` 在边界时刻归属下一步骤。
- `virtualTimeMs` 是唯一播放时钟；速度只缩放 `realDeltaMs → virtualTimeMs`，不改时间戳/步骤边界。
- `revealedPackets = packets.filter(p => p.arriveMs <= t)`；`currentPacket = 按 (arriveMs, id) 排序后的最后一个 revealed`。表格行只在 `arriveMs` 后出现。
- `inFlightPackets = packets.filter(p => p.sendMs <= t && t < p.arriveMs)`；拓扑可显示飞行中的包；`packetTravelProgress = clamp((t - sendMs) / (arriveMs - sendMs))`。
- `currentStep = 区间 [startMs, endMs) 包含 t 的步骤`；步骤起点时刻归属新步骤；`t = durationMs` 归属最后一步。
- 播放状态：`idle | playing | paused | ended`；重播 = seek(0) + play；重置 = seek(0) + pause。
- 按包前进/后退 = seek 到相邻包的 `arriveMs` 边界；单步 = 前进一包并暂停（与“下一包”同一粒度，不引入第三种时间粒度）；步骤跳转 = seek 到 `step.startMs`。跳转后可见包仍由 `arriveMs` 派生，不额外维护“清空包”状态；回到无包状态用“重置”。
- 步骤 seen 的“越过终点”包含恰好到达 `step.endMs`；边界时刻 `currentStep` 归属下一步骤，但该步骤仍记为 seen。
- 点击数据包行 = `seek(packet.arriveMs)` + 暂停 + `inspectorOpen = true`；检查器显示 `currentPacket`，不维护独立 `selectedPacket/inspectedPacketId` 状态。
- 打开检查器时暂停播放；检查器的上一包/下一包限制在 `revealedPackets` 内，避免参考站的前进不确定性。

### 9.4 字节/层/字段不变量

- `bytes.length` 等于最后一层 `endByte`；每个字节为 0–255 整数。
- `layers` 按封装顺序（外→内）排列；`layers[0].startByte = 0`；`layers[i].endByte = layers[i+1].startByte`；最后一层 `endByte = bytes.length`；层长度和 = 包长。
- 字段绝对范围 = `layer.startByte * 8 + field.bitOffset`（bit）；必须落在所属层 `[startByte*8, endByte*8)` 内。
- 同一父字段的兄弟字段不得重叠；`children` 必须完全落在父字段范围内；父/子重叠是允许的（用于 Flags 字节与各位）。
- 十六进制、字段高亮、层高亮全部从 `bytes + bitOffset/bitLength` 派生；禁止另存可能漂移的 hex 字符串。
- `opaque: true` 的层不展示解码字段；加密/压缩区域不得伪造明文。
- `example: true` 的值必须在 UI 标注“示例”；校验和/长度等派生值由构建脚本计算或明确标注为示例。
- 每个字段必须有 `specRef`；字段类型/长度必须与规范一致。

### 9.5 校验规则（`validate:data`）

| ID | 校验 |
|---|---|
| V-01 | 协议/步骤/包/层/字段 ID 唯一 |
| V-02 | 步骤连续、排序、覆盖 `[0, durationMs]` |
| V-03 | 每个包恰好归属一个存在的步骤；无孤儿包 |
| V-04 | `sendMs/arriveMs` 在步骤闭区间内且有序（边界归属规则见 §9.3） |
| V-05 | 字节长度为包长、每字节 0–255 |
| V-06 | 层连续覆盖整包；层字节和=包长 |
| V-07 | 字段位范围在层内；兄弟字段不重叠；子字段在父字段内 |
| V-08 | 字段 `specRef` 存在；opaque 层无伪造字段 |
| V-09 | `example` 标记与展示文案一致 |
| V-10 | 节点/链路引用存在；包的 src/dst 节点存在；`visibleDuringSteps` 引用有效 |
| V-11 | zh/en 翻译键存在且无遗漏 |
| V-12 | golden fixture 的字段值/偏移/hex 与数据一致 |
| V-13 | `Note.atMs` 在其所属步骤闭区间内 |
| V-14 | `Fact.value` 与 `Fact.valueKey` 恰好存在一个 |

### 9.6 Worked example：DNS 查询包（75 字节）

**包结构**

| 层 | 字节范围（半开） | 长度 | 关键字段 |
|---|---|---|---|
| Ethernet II | `[0, 14)` | 14 | dst MAC、src MAC、EtherType=0x0800 |
| IPv4 | `[14, 34)` | 20 | version/IHL、total length=61、TTL=128、protocol=17、src/dst |
| UDP | `[34, 42)` | 8 | src port=54871、dst port=53、length=41、checksum |
| DNS | `[42, 75)` | 33 | ID、flags、counts、QNAME、QTYPE、QCLASS |

校验：`14 + 20 + 8 + 33 = 75`；IPv4 total length `20 + 8 + 33 = 61`；UDP length `8 + 33 = 41`。

**字段位偏移（相对层起点）**

| 层 | 字段 | bitOffset | bitLength | 绝对值（bit） | 说明 |
|---|---|---:|---:|---:|---|
| Ethernet | dst MAC | 0 | 48 | 0–47 | 6 字节 |
| Ethernet | src MAC | 48 | 48 | 48–95 | 6 字节 |
| Ethernet | EtherType | 96 | 16 | 96–111 | 0x0800 |
| IPv4 | version | 0 | 4 | 112–115 | 4 |
| IPv4 | IHL | 4 | 4 | 116–119 | 5（20 字节） |
| IPv4 | total length | 16 | 16 | 128–143 | 61 |
| IPv4 | identification | 32 | 16 | 144–159 | 示例 |
| IPv4 | flags + fragment offset | 48 | 16 | 160–175 | DF 示例 |
| IPv4 | TTL | 64 | 8 | 176–183 | 128 |
| IPv4 | protocol | 72 | 8 | 184–191 | 17=UDP |
| IPv4 | header checksum | 80 | 16 | 192–207 | 构建时计算 |
| IPv4 | src address | 96 | 32 | 208–239 | 192.168.1.10 |
| IPv4 | dst address | 128 | 32 | 240–271 | 8.8.8.8 |
| UDP | src port | 0 | 16 | 272–287 | 54871 |
| UDP | dst port | 16 | 16 | 288–303 | 53 |
| UDP | length | 32 | 16 | 304–319 | 41 |
| UDP | checksum | 48 | 16 | 320–335 | 构建时计算 |
| DNS | ID | 0 | 16 | 336–351 | 0x9a3e 示例 |
| DNS | flags（父） | 16 | 16 | 352–367 | 含下列子字段 |
| DNS | QR | 16 | 1 | 352 | 0=query |
| DNS | Opcode | 17 | 4 | 353–356 | 0=QUERY |
| DNS | AA | 21 | 1 | 357 | 0 |
| DNS | TC | 22 | 1 | 358 | 0 |
| DNS | RD | 23 | 1 | 359 | 1 |
| DNS | RA | 24 | 1 | 360 | 0 |
| DNS | Z | 25 | 1 | 361 | 0 |
| DNS | AD | 26 | 1 | 362 | 0 |
| DNS | CD | 27 | 1 | 363 | 0 |
| DNS | RCODE | 28 | 4 | 364–367 | 0=NOERROR |
| DNS | QDCOUNT | 32 | 16 | 368–383 | 1 |
| DNS | ANCOUNT | 48 | 16 | 384–399 | 0 |
| DNS | NSCOUNT | 64 | 16 | 400–415 | 0 |
| DNS | ARCOUNT | 80 | 16 | 416–431 | 0 |
| DNS | QNAME | 96 | 136 | 432–567 | 17 字节：www.example.com. |
| DNS | QTYPE | 232 | 16 | 568–583 | 1=A |
| DNS | QCLASS | 248 | 16 | 584–599 | 1=IN |

绝对 bit 从包首字节起算；字节 42 的 bit 0 是 DNS ID 的高位。QNAME 的 17 字节构成：`3www`（4）+ `7example`（8）+ `3com`（4）+ root（1）。

**步骤与时间示例**

| 步骤 | 时间范围 | 包 |
|---|---|---|
| 1 询问解析器 | 0–12ms | #1 客户端→解析器，send 0 / arrive 12 |
| 2 根服务器 | 12–22ms | #2 解析器→根，12/17；#3 根→解析器，17/22 |
| 3 TLD 服务器 | 22–42ms | #4 解析器→TLD，22/32；#5 TLD→解析器，32/42 |
| 4 权威服务器 | 42–82ms | #6 解析器→权威，42/62；#7 权威→解析器，62/81 |
| 5 回答与缓存 | 82–100ms | #8 解析器→客户端，82/92 |

**十六进制片段（示例）**

```text
0000  00 00 5e 00 53 01 00 00 5e 00 53 10 08 00 45 00
0010  00 3d 7c 2b 40 00 80 11 CS CS c0 a8 01 0a 08 08
0020  08 08 d6 57 00 35 00 29 CS CS 9a 3e 01 00 00 01
0030  00 00 00 00 00 00 03 77 77 77 07 65 78 61 6d 70
0040  6c 65 03 63 6f 6d 00 00 01 00 01
```

`CS` 表示由构建/校验脚本计算的 IPv4/UDP 校验和；golden fixture 存实际值，不得把占位符当作真实值。

**校验清单**

- 层边界、字段位范围、QNAME 字节构成全部可人工核对；
- hex 偏移 0x00、0x0E、0x22、0x2A 分别对应 Ethernet/IPv4/UDP/DNS 起点；
- 打开检查器时，点击 IPv4 `total length` 字段应高亮字节 16–17；点击 DNS `ID` 应高亮字节 42–43。

## 10. 协议内容基线

> 所有包均为构造的教学示例，使用文档地址段（192.0.2.0/24、198.51.100.0/24、203.0.113.0/24）与示例域名；不得声称是真实抓包。加密/压缩区域必须 `opaque`，不得编造明文。

### 10.1 DNS

| 项 | 要求 |
|---|---|
| 学习目标 | 域名解析与查询响应 |
| 最低场景 | `www.example.com` A 记录递归解析；客户端→解析器→根→TLD→权威→返回 |
| 步骤 | 询问解析器、根服务器、TLD 服务器、权威服务器、回答与缓存 |
| 层 | Ethernet II / IPv4 / UDP / DNS（TCP fallback 可在说明中提及） |
| 必须字段 | DNS Header：ID、QR、Opcode、AA、TC、RD、RA、RCODE、QD/AN/NS/ARCOUNT；Question：QNAME、QTYPE、QCLASS；Answer：NAME、TYPE、CLASS、TTL、RDLENGTH、RDATA；引荐中的 NS 与 glue |
| RFC | RFC 1034、RFC 1035 |
| Opaque | 无（全明文） |
| Golden fixture | 3 个：查询 75B；根/TLD 引荐响应；权威回答（A 记录 + TTL）。断言 ID/flags/counts/QNAME、A 记录 203.0.113.10、TTL |
| 人工复核 | 递归顺序、引荐 vs 权威回答、TTL/缓存语义、TC/TCP fallback 说明 |

### 10.2 TCP

| 项 | 要求 |
|---|---|
| 学习目标 | 三次握手、数据传输、四次挥手 |
| 最低场景 | 客户端与服务器建立连接 → 至少一个数据段 + ACK → 四次挥手 |
| 步骤 | SYN、SYN-ACK、ACK、数据、ACK、FIN-ACK（主动方）、ACK、FIN-ACK（被动方）、ACK |
| 层 | Ethernet II / IPv4 / TCP；应用负载 opaque |
| 必须字段 | 源/目的端口、Seq、Ack、Data Offset、Flags（CWR/ECE/URG/ACK/PSH/RST/SYN/FIN）、Window、Checksum、Urgent Pointer；可选 MSS/SACK/时间戳 |
| RFC | RFC 9293 |
| Opaque | 应用负载 opaque；TCP 头可见 |
| Golden fixture | 3 个：三次握手（SYN/SYN-ACK/ACK）；数据段 + ACK；四次挥手（FIN/ACK 序列）。断言序号算术与标志组合 |
| 人工复核 | 状态迁移、标志组合、Seq/Ack 语义、窗口字段 |

### 10.3 TLS

| 项 | 要求 |
|---|---|
| 学习目标 | TLS 握手与安全连接建立 |
| 最低场景 | TLS 1.3 over TCP 443；ClientHello → ServerHello → 加密握手 → 应用数据 → close_notify |
| 步骤 | ClientHello、ServerHello、加密握手（EncryptedExtensions/Certificate/CertificateVerify/Finished）、客户端 Finished、应用数据、关闭 |
| 层 | Ethernet II / IPv4 / TCP / TLS Record；握手消息在 record 内 |
| 必须字段 | Record：ContentType、legacy_version、length；Handshake：type、length；ClientHello：legacy_version、random、session_id、cipher_suites、SNI、supported_versions、key_share、signature_algorithms、ALPN；ServerHello：selected version/cipher、key_share |
| RFC | RFC 8446 |
| Opaque | ServerHello 之后的握手与应用数据均为加密记录；Certificate/Finished 不得伪造明文；close_notify 在 TLS 1.3 中为加密告警 |
| Golden fixture | 3 个：ClientHello；ServerHello；加密握手/应用数据记录。断言字段、record 长度、opaque 标记，不出现伪造证书明文 |
| 人工复核 | TLS 1.3 1-RTT 流程、密钥交换、加密边界、证书不作为明文展示 |

### 10.4 HTTP/1.1

| 项 | 要求 |
|---|---|
| 学习目标 | 请求与响应机制 |
| 最低场景 | 明文 HTTP/1.1：`GET / HTTP/1.1` → `200 OK` + HTML 正文 |
| 步骤 | 建立连接（可复用 TCP 步骤）、请求、响应、关闭/保持 |
| 层 | Ethernet II / IPv4 / TCP / HTTP（文本） |
| 必须字段 | 请求行（method/target/version）、Host、User-Agent、Accept、CRLF、正文；状态行、Content-Type、Content-Length、Date、正文 |
| RFC | RFC 9110、RFC 9112 |
| Opaque | 无加密；大正文可截断并标注“正文截断” |
| Golden fixture | 3 个：请求行 + 头部；响应状态行 + 头部；正文 + 连接关闭。断言 Content-Length 与正文长度一致 |
| 人工复核 | 报文分帧、头部语义、Content-Length/Transfer-Encoding |

### 10.5 HTTP/2

| 项 | 要求 |
|---|---|
| 学习目标 | 二进制分帧与多路复用 |
| 最低场景 | 明文 h2c（prior knowledge，教学场景）：连接前言、SETTINGS、两条并发流的 HEADERS/DATA、WINDOW_UPDATE/GOAWAY；说明生产环境通常 over TLS，帧会被加密 |
| 步骤 | 前言与 SETTINGS、流 1 请求头、流 3 请求头、流 1 响应 DATA、流 3 响应 DATA、流控/关闭 |
| 层 | Ethernet II / IPv4 / TCP / HTTP/2 Frame；TLS 可选 |
| 必须字段 | 帧头 Length(24)、Type(8)、Flags(8)、R(1)、Stream ID(31)；HEADERS、DATA、SETTINGS；HPACK 编码块与解码后的头部表 |
| RFC | RFC 9113、RFC 7541（HPACK） |
| Opaque | HPACK 编码块为压缩二进制，标 opaque 或单独展示“decoded”表；若 over TLS，整帧 opaque |
| Golden fixture | 3 个：连接前言 + SETTINGS；两条流 HEADERS/DATA；WINDOW_UPDATE/GOAWAY。断言帧头、stream ID、flags、HPACK 解码结果与交错顺序 |
| 人工复核 | 帧类型/flags、流多路复用、HPACK 动态表、流控；不得把 HPACK 原始字节伪装成明文 |

### 10.6 HTTP/3

| 项 | 要求 |
|---|---|
| 学习目标 | QUIC 与基于 UDP 的 HTTP 通信 |
| 最低场景 | QUIC over UDP 443：Initial（CRYPTO 携带 ClientHello）→ Handshake → 1-RTT HTTP/3 请求/响应 → 关闭 |
| 步骤 | QUIC Initial、Server Initial/Handshake、握手完成、1-RTT 请求头（QPACK）、响应 DATA、关闭 |
| 层 | Ethernet II / IPv4 / UDP / QUIC Packet / QUIC Frame / HTTP/3 Frame |
| 必须字段 | QUIC 长/短头、Version、DCID/SCID、Packet Number、CRYPTO/STREAM/ACK 帧；HTTP/3 HEADERS/DATA/SETTINGS；QPACK 编码块 |
| RFC | RFC 9000、RFC 9001、RFC 9114、RFC 9204（QPACK） |
| Opaque | QUIC 包载荷加密（Initial/Handshake/1-RTT）；不得伪造明文；如需展示解密后的逻辑内容，必须明确标注“decrypted for teaching”，并保留原始密文 |
| Golden fixture | 3 个：QUIC Initial/ClientHello；Handshake/1-RTT；HTTP/3 HEADERS/DATA。断言 QUIC 头、Packet Number、帧类型、stream ID、HTTP/3 帧头与加密边界 |
| 人工复核 | QUIC/TLS 集成、加密级别、包号、QPACK、HTTP/3 帧语义 |

### 10.7 协议内容完成门槛

- 每协议至少 1 个端到端场景；HTTP/2 至少 2 条并发流；HTTP/3 必须展示 QUIC 握手与 HTTP/3 帧。
- 每协议至少 3 个 golden fixtures（关键包），覆盖该协议的关键阶段（建立/查询、数据传输、关闭/错误边界之一）。
- 每协议一份人工复核记录：复核人、日期、RFC 条款、发现的问题与修复。
- 加密/压缩/未知区域必须 opaque；任何“解密视图”必须显式标注，不得误导为原始明文。

## 11. UI 与视觉系统

### 11.1 布局

| 断点 | 布局 |
|---|---|
| ≥1280 | 三列：目录 280–320 / 画布自适应 / 检查器 320–360；底部数据包流 220–260 高 |
| 768–1279 | 两列；目录抽屉；检查器侧栏或模态 |
| <768 | 单列；目录抽屉；检查器全屏模态；表格在容器内横向滚动 |

硬性验收：`document.documentElement.scrollWidth <= window.innerWidth`，360/390/768/1280 均成立。参考站 390px 的横向溢出证据见 [17-mobile-390.png](../research/screenshots/17-mobile-390.png)。

### 11.2 视觉方向

采用“暖纸技术手册 / 深海蓝实验台”方向，但使用 PacketLens 自有资产与令牌：

- **暖纸底 + 深海蓝主视觉**：浅色为暖纸中性色，深色为暖墨/深海军蓝；界面层只用中性色 + 一个深海蓝强调色。
- **莫兰迪色只承担语义区分**：协议、消息类型、协议层使用低饱和莫兰迪色，不用于模块/面板装饰；同一视图语义色不超过 4 种。
- 数据包、时序图、字段检查器的颜色用于“帮助理解协议”（谁发的、哪一层、请求/响应/握手），不是给每个模块换颜色。
- 颜色不是唯一信号：必须同时有文字、图标或线型；图例始终可见。
- 数据/地址/端口/时间用等宽；中文长文用无衬线，避免全站等宽的阅读负担。
- 等距设备/网格为设计方向，资产独立绘制。

### 11.3 建议令牌（A-06：原型后定稿）

| 令牌 | 浅色（暖纸） | 深色（暖墨） | 用途 |
|---|---|---|---|
| `--bg` | `#f3eee4` | `#12181e` | 画布 |
| `--surface` | `#fbf8f2` | `#1a222a` | 面板 |
| `--surface-2` | `#ece4d7` | `#232d36` | 次级面板 |
| `--border` | `#d3c6b4` | `#3b4a56` | 发丝线 |
| `--text` | `#1b2a33` | `#ece6da` | 主文字 |
| `--text-muted` | `#6b6258` | `#a99f92` | 次级文字 |
| `--accent` | `#123b5d` | `#8fb4d4` | 主操作/选中/深海蓝强调 |
| `--accent-strong` | `#0b2a44` | `#a9c7e0` | 悬停/强调 |
| `--selected-bg` | `#e7edf2` | `#22333f` | 当前协议/步骤 |
| `--selected-border` | `#123b5d` | `#8fb4d4` | 当前协议/步骤描边 |
| `--success` | `#3f7050` | `#8fbf9a` | 学习中/完成 |
| `--success-bg` | `#e4eee6` | `#1e3328` | 状态徽章底 |
| `--data-blue` | `#466a88` | `#8fb0c9` | DNS/查询；IPv4 层块 |
| `--data-green` | `#4f7354` | `#9bb89a` | TCP/握手；TCP/UDP 层块 |
| `--data-amber` | `#8a622d` | `#d6b37a` | 请求/客户端 |
| `--data-violet` | `#6f5e80` | `#b0a1c1` | 响应/服务端；应用/安全层块 |

以上为建议值，已做基础对比度检查；最终以原型评审（A-06）为准。

#### 11.3.1 色彩使用规则

1. **界面层**只使用纸色/墨色/深海蓝；不要给侧栏、拓扑、概览、表格分别分配主题色。
2. **数据语义色**只用于：协议/消息类型、请求/响应/握手方向、协议层、字段类型、图例、当前路径。
3. 每套尺度（消息/层）内不超过 4 种语义色；超出时用形状/线型/标签区分，不再增加颜色。
4. 不要用颜色表示“模块身份”；模块边界用留白、发丝线、标题层级。
5. 正文对比度 ≥4.5:1，非文本 ≥3:1；颜色不能作为唯一状态信号。
6. 颜色分两套尺度，不混用：
   - **消息/事件色**（数据包行、图例、时序箭头、当前路径）：DNS=蓝、TCP=绿、请求/查询=琥珀、响应/回答=紫。
   - **层色**（检查器层堆叠、封装条）：Ethernet=中性纸灰、IPv4/IPv6=蓝、TCP/UDP=绿、TLS/HTTP/DNS/QUIC=紫。
   - 同一 DNS 包的消息色为蓝、其 DNS 层块为紫，这是“事件”与“结构”两种尺度；层块必须带层名，不能只靠颜色。

层色映射（结构色，固定）：

| 层 | 颜色令牌 | 说明 |
|---|---|---|
| Ethernet | 中性纸灰 | 不参与协议语义，弱化显示 |
| IPv4 / IPv6 | `--data-blue` | 网络层 |
| TCP / UDP | `--data-green` | 传输层 |
| TLS / HTTP / DNS / QUIC | `--data-violet` | 应用/安全层；同一层在不同视图保持一致 |

字体：

```text
--font-sans: "Inter", "Noto Sans SC", system-ui, sans-serif;
--font-mono: "JetBrains Mono", "Noto Sans Mono", ui-monospace, monospace;
```

层级：协议标题 28/700；区块 18/700；正文 14/400；数据 13/500；标签 12/600。圆角 4px（面板）/6px（模态）；仅模态使用大阴影。

### 11.4 组件与状态

- AppShell、CourseSidebar、ProtocolOverview、StepList、StepDetail、TopologyCanvas、SequenceCanvas、TimelineControls、PacketTable、PacketInspector、LayerStack、FieldList、HexView、EncapsulationBar、ProgressBadge、EmptyState、ErrorState。
- 状态：idle、playing、paused、ended、inspectorOpen、drawerOpen、theme、lang、offline；`currentPacket` 由时间轴派生，不单独存 `selectedPacket`。
- 空状态：未播放时“线路上还没有数据包”；无选择时概览；错误状态显示可恢复操作。

### 11.5 动效

- 播放：包沿链路移动；到达时表格行出现；当前行/设备/消息高亮。
- UI：视图切换 200–300ms；抽屉 240ms；模态 180ms；使用 ease-out。
- **基础减少动效（P0）**：`prefers-reduced-motion` 下关闭位移/缩放，仅保留透明度变化；核心学习闭环不受影响。
- **复杂动效优化（P1）**：路径/时序的精细降级、逐帧性能优化、非关键装饰动画的进一步削减。

## 12. i18n、主题与响应式

### 12.1 i18n

- 第一期 zh/en；UI 与协议叙述全部走翻译键。
- 数据只存 key（如 `protocol.dns.title`、`protocol.dns.step.root.title`、`field.ipv4.ttl.description`），不存中文/英文正文。
- 协议缩写、RFC 名称、规范字段名保持英文；中文解释通过说明字段提供。
- 翻译键完整性测试：数据/UI 引用的 key 在 zh/en 均存在；无 raw key 显示。
- 默认语言：持久化偏好 → 浏览器语言 → 中文（设计默认，可在原型评审调整）。

### 12.2 主题

- `data-theme="light|dark"`；`color-scheme` 同步；初始化在首屏绘制前完成，避免闪烁。
- 主题持久化到 `packetlens:preferences:v1`；系统主题跟随为 P1（可选）。

### 12.3 响应式验收

- Playwright 在 360、390、768、1280 宽度下断言无页面级横向滚动。
- 数据包表格允许容器内横向滚动，但不能撑破页面。
- 移动端目录为抽屉，检查器为全屏模态；核心闭环（选协议→播放→看包）可完成。

## 13. 进度与持久化

### 13.1 存储键

```text
packetlens:preferences:v1
packetlens:progress:v1
```

### 13.2 Schema

```ts
interface PreferencesV1 {
  version: 1;
  theme: 'light' | 'dark';
  lang: 'zh' | 'en';
  view: 'network' | 'sequence';
  sidebarOpen: boolean;
  speed: 0.5 | 1 | 1.5 | 2;
}

interface ProgressV1 {
  version: 1;
  lastProtocolId?: string; // 用于恢复上次打开的协议
  protocols: Record<string, {
    seenSteps: number[];
    completed: boolean;
    lastStepIndex?: number;
    updatedAt: string; // ISO 8601
  }>;
}
```

### 13.3 规则（A-03 已确认）

- **seen 的写入条件**：只在该步骤详情被打开，或**连续播放/单步推进**越过该步骤终点时，将该步骤索引写入 `seenSteps`。
- **跳过不记 seen**：步骤跳转、深链接、拖动时间轴等 seek 操作不把中间被跳过的步骤写入 `seenSteps`；若跳转同时打开目标步骤详情，只记录目标步骤。`lastStepIndex` 记录当前位置。
- **完成判定**：只有 `seenSteps` 覆盖全部步骤，且用户到达时间轴终点（播放/单步到达 `durationMs`），才设 `completed: true`。直接跳到最后一步不会自动完成。
- **恢复位置**：选择协议时更新 `lastProtocolId`；刷新/重开时恢复 `lastProtocolId` 及其 `lastStepIndex`（索引不存在则回退到该协议概览）。
- 进度写入只在有意义的状态转换时发生（步骤 seen、步骤变化、暂停、完成、页面隐藏），不逐帧写。
- 读取时校验：`version === 1` → 校验并补默认可选字段；未知协议丢弃该条；`lastStepIndex` 越界 → 回退协议概览。
- 版本迁移：`version < 1` 时尝试已注册迁移；无迁移或数据损坏/`version > 1` → 重置为默认并给出一次提示；提供“重置进度”，清空 `seenSteps/completed/lastStepIndex`。
- 不使用参考站的 `protocol-explorer:*` 键。

## 14. 质量与验收

### 14.1 测试层级

| 层级 | 工具 | 覆盖 |
|---|---|---|
| 数据校验 | `scripts/validate-data.ts` + Zod | V-01…V-14 |
| 单元 | Vitest | 播放状态机、seek/replay/speed、解析器、hex 映射、i18n key、进度迁移 |
| 组件 | React Testing Library | 表格/拓扑/时序/检查器与时间轴同步 |
| E2E | Playwright | 6 协议核心闭环、深链接、主题/语言、响应式、离线、reduced motion |
| 视觉 | Playwright 截图 | 360/390/768/1280、明暗主题、关键组件 |
| 性能 | Lighthouse / Chrome Performance | 首屏 JS、LCP、动画帧率（P0-20） |
| 浏览器 | Playwright Chromium/Firefox/WebKit + iOS Safari | 核心闭环冒烟（P0-21） |
| 手动 | 复核清单 | RFC 准确性、hex/字段抽查、可访问性 |

命名约定：单元测试按模块（`tests/unit/playback.test.ts`、`tests/unit/dissect.test.ts` 等），E2E 按旅程/协议（`tests/e2e/dns.spec.ts` 等）；每个 P0 行至少映射到一个测试文件或人工清单项。

### 14.2 P0 验收矩阵

| ID | P0 能力 | 自动化验收 | 人工/证据 |
|---|---|---|---|
| P0-01 | 6 协议可播放 | 每协议一条 E2E：选择→播放/暂停→步骤跳转→包出现；断言协议 ID、包总数、当前包与表格一致 | RFC 复核记录；每协议截图 |
| P0-02 | 课程目录/概览/步骤 | E2E：目录切换；概览字段与 fixture 一致；步骤数与数据一致；返回概览后标题为协议名 | 双语截图 |
| P0-03 | 网络拓扑 | E2E：6 场景的节点/链路按数据渲染；`currentPacket` 的 src/dst 节点高亮；断言节点/链路数 | 拓扑截图 |
| P0-04 | 时序图 | E2E：参与者/消息按数据渲染；`currentPacket` 对应消息高亮；与拓扑同一 `currentPacket` | 时序截图 |
| P0-05 | 播放控制 | 单元：状态机 play/pause/seek/replay/reset/speed；E2E：时间与包可见性 | 手动操作清单 |
| P0-06 | 步骤跳转 | E2E：点击步骤 → `virtualTimeMs = step.startMs`、详情标题/计数正确、步骤起点的可见包数符合 fixture | 截图 |
| P0-07 | 数据包表格 | 组件/E2E：7 列、按到达时间出现、当前行高亮、点击行 seek 到 arriveMs 并打开检查器 | 视觉检查 |
| P0-08 | 检查器 | 单元：fixture 解析；E2E：打开/关闭/前后切换；检查器显示 `currentPacket`；层字节和=包长 | hex/字段抽查 |
| P0-09 | 层/字段/封装 | 单元：层顺序、字段位范围、父子字段、封装顺序 | DNS worked example |
| P0-10 | Hex | 单元：字节生成、偏移、字段高亮范围 | 人工抽查 |
| P0-11 | zh/en | 单元：key 完整性；E2E：切换后无 raw key | 双语截图 |
| P0-12 | 主题 | E2E：切换后断言 body/panel/text/accent 计算样式与令牌表一致；刷新保持 | 明暗截图 |
| P0-13 | 响应式 | Playwright 360/390/768/1280 断言 `scrollWidth <= innerWidth` | 4 张截图 |
| P0-14 | 进度 | 单元：schema/migration/corruption；E2E：打开详情记 seen、跳过不记 seen、单步/播放越过（含恰好 endMs）记 seen、完成需补看、刷新恢复上次协议/步骤、重置 | 手动刷新 |
| P0-15 | 离线 | Playwright：首次加载 → offline → reload → 完成 DNS 闭环；断言 6 协议数据已缓存 | 断网记录 |
| P0-16 | 准确性 | golden fixtures：字段/长度/偏移/hex；层和=包长 | 逐协议 RFC 复核签字 |
| P0-17 | 质量门禁 | `validate:data`、`tsc --noEmit`、lint、unit、E2E、build 全绿；`CREDITS.md` 与资产来源清单存在 | CI 记录 |
| P0-18 | 可访问性最小基线 | axe 无 critical；键盘完成核心闭环；dialog 焦点陷阱；`aria-live` 宣告当前包/步骤 | 键盘/读屏抽查 |
| P0-19 | 基础减少动效 | Playwright `emulateMedia({ reducedMotion: 'reduce' })`：断言无大幅位移/缩放，核心闭环可用 | 录屏/截图 |
| P0-20 | 性能目标测量 | Lighthouse/Chrome Performance 在目标设备测首屏 JS、LCP、动画帧率；记录目标值与差距 | 设备/版本/结果记录 |
| P0-21 | 目标浏览器冒烟 | Playwright Chromium/Firefox/WebKit 跑核心闭环；iOS Safari 手动 | 浏览器矩阵记录 |

### 14.3 DoD（完成定义）

- 功能可用 + 无控制台错误。
- 数据校验通过；6 协议 golden fixtures 通过。
- P0-01…P0-21 全部有自动化结果或人工签字。
- zh/en 无缺失 key；360/390/768/1280 无横向滚动。
- 离线重载可完成核心闭环。
- `README.md`、`docs/architecture.md`、`docs/test-report.md`、`CREDITS.md` 更新（代码阶段创建）。
- 人工审查通过（N-02）。

## 15. 里程碑

### 15.1 文档阶段

| 里程碑 | 工作 | 出口条件 |
|---|---|---|
| D0 | `00-consistency-audit.md` | 需求 ID、冲突裁决、假设登记完成 |
| D1 | `01-development-baseline.md` | 本文完成；P0 矩阵可执行 |
| D2 | 人工审核与冻结 | 冲突/假设确认；进入代码阶段 |

### 15.2 代码阶段（审核后）

| 里程碑 | 工作 | 出口条件 |
|---|---|---|
| C0 | Vite/React/TS 脚手架、lint、Vitest、Playwright、tokens、i18n、router、storage、Zod schema | build/typecheck/lint/空测试通过 |
| C1 | DNS 纵向切片：数据→播放→表格→拓扑→时序→检查器→进度 | DNS E2E 闭环通过；作为视觉原型，A-06 令牌在 C1 后评审定稿 |
| C2 | TCP/TLS/HTTP1.1/HTTP2/HTTP3 内容与解码器 | 每协议 E2E + golden fixtures + RFC 复核 |
| C3 | 主题、zh/en、响应式、进度 UI、PWA 离线 | 360/390/768/1280、离线、持久化通过 |
| C4 | P1：搜索、快捷键、深链接、专注模式、复杂动效优化 | 每项独立验收；可裁剪 |
| C5 | 性能测量（P0-20）、浏览器矩阵（P0-21）、可访问性、视觉打磨、人工复核 | P0-01…P0-21 全绿 |

## 16. 风险与缓解

| 风险 | 说明 | 缓解 |
|---|---|---|
| HTTP/2/3 准确性 | 参考站无 H2 条目；H3 涉及 QUIC/TLS/QPACK | RFC 依据 + golden fixtures + 人工复核；必要时减少动画细节 |
| 内容工作量 | 6 协议 × 步骤/包/字段 | 先 DNS 纵向切片，再复用模板；数据驱动 |
| 时间轴同步 | 四视图共享状态，易漂移 | 纯引擎 + 单一 store + selectors + E2E |
| SVG 资产 | 等距设备/图标制作耗时 | 先做最小设备库；自有资产；可逐步替换 |
| 移动端溢出 | 参考站 390px 有问题 | 移动优先 + `min-width: 0` + 容器内滚动 + Playwright 断言 |
| 范围蔓延 | 参考站启发项多 | OPT 分级；P1 可裁剪；P0 不扩大到 39 协议/22 语言 |
| 离线/PWA | 字体/图标/数据缓存 | 自托管资源；预缓存；离线 E2E |
| i18n key 漂移 | 数据与文案分离 | 数据只存 key；完整性测试；CI |
| 进度 schema 变更 | 后续加协议/步骤 | 版本号 + 迁移/回退默认 + 重置 |

## 17. 假设与决策记录

| ID | 项 | 默认 | 状态 |
|---|---|---|---|
| A-01 | 默认协议 | DNS | **已确认** |
| A-02 | 部署目标 | 部署时再确定；需 SPA rewrite | **已确认：部署时定** |
| A-03 | 进度完成判定 | 跳过不记 seen；打开详情/连续播放或单步越过终点才记；完成需全部 seen + 到达终点 | **已确认** |
| A-04 | 可访问性目标 | 基础无障碍 P0；WCAG AA 为 P1 | **已确认** |
| A-05 | 性能预算 | JS ≤250KB gzip；LCP <2.5s；60fps | **已确认：目标值，后续实测** |
| A-06 | 视觉令牌 | 暖纸 + 深海蓝主视觉；莫兰迪仅语义；§11.3 为建议值 | **已确认：原型后定稿** |
| A-07 | 浏览器支持 | 最近两个大版本 + iOS Safari | **已确认** |
| A-08 | P1 承诺 | 可裁剪，不阻塞首期交付 | **已确认** |

## 附录 A：需求 → FR 映射

| 需求 | FR/NFR |
|---|---|
| S-01…S-06 六协议 | §10.1–10.6；FR-01–FR-07 |
| S-07 PCAP | OUT（§3.3）；预留 PacketSource 接口 |
| FR-14…FR-16（P1） | §3.2；不阻塞首期 |
| G-00 在线/离线 | NFR-07 |
| G-01 协议可视化 | FR-03、FR-04 |
| G-02 播放/速度/重播 | FR-05 |
| G-03 双视图 | FR-03、FR-04 |
| G-04 数据包/封装 | FR-06、FR-07 |
| G-05 协议知识 | FR-01、FR-02 |
| G-06 可扩展 | §8、§9 |
| M-01 课程 | FR-01、FR-02 |
| M-02/M-03 拓扑/时序 | FR-03、FR-04 |
| M-04 时间轴 | FR-05 |
| M-05/M-06 检查器/封装 | FR-06、FR-07 |
| M-07 中英文 | NFR-05 |
| M-08 主题/响应式 | NFR-06 |
| M-09 进度 | FR-08、NFR-08 |
| P-01 准确性 | NFR-01、§10、§14 |
| P-02 数据/渲染分离 | NFR-02、§8 |
| P-03 模块化 | NFR-03、§8 |
| P-04 状态统一 | NFR-04、§9 |
| P-05 渐进 | §15 |
| P-06 独立实现 | NFR-12 |
| P-07 可验证 | NFR-13、§14 |
| N-01 工程质量 | §8、§14 |
| N-02 人工审查 | §14.3、§15.1 |
| N-03 渐进扩展 | §15 |

### 附录 A.1：FR/NFR → P0 验收

| 需求 | P0 验收 |
|---|---|
| FR-01 / FR-02 | P0-02 |
| FR-03 | P0-03 |
| FR-04 | P0-04 |
| FR-05 | P0-05 / P0-06 |
| FR-06 | P0-07 |
| FR-07 | P0-08 / P0-09 / P0-10 / P0-16 |
| FR-08 | P0-14 |
| NFR-01 | P0-16 |
| NFR-02 | P0-09 / P0-17 |
| NFR-03 | P0-17 |
| NFR-04 | P0-04 |
| NFR-05 | P0-11 |
| NFR-06 | P0-12 / P0-13 |
| NFR-07 | P0-15 |
| NFR-08 | P0-14 |
| NFR-09 | P0-18 / P0-19 |
| NFR-10 | P0-20 |
| NFR-11 | P0-21 |
| NFR-12 | P0-17（CREDITS/资产来源） |
| NFR-13 | P0-17 |
| 6 协议可播放 | P0-01 |
| 基础减少动效 | P0-19 |

## 附录 B：术语

- **Timeline**：一个协议的完整教学时间轴，包含步骤、数据包、场景。
- **Step**：时间轴上的连续时间区间，对应一个学习步骤。
- **Packet**：一次发送/到达事件；属于唯一 Step；包含字节与层。
- **Layer**：包的协议层（Ethernet/IPv4/UDP/DNS…），有字节范围与字段。
- **Field**：层内字段，使用相对 bit 偏移/长度；可含子字段。
- **opaque**：加密/压缩/不可解码区域，只显示字节与说明，不伪造明文。
- **golden fixture**：固定的验收样本，断言字段值、长度、偏移、hex。
- **P0/P1/P2**：第一期必须 / 第一期增强 / 后续。
