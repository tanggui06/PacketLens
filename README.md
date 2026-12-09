# PacketLens

PacketLens 是一个交互式网络协议可视化实验室，用拓扑、时序、时间轴和数据包检查器展示协议的工作过程。

当前处于 **P1 已验收、待部署**：C0–C5 与 P1 三项已完成，P0 验收矩阵与 WCAG 2.2 AA 人工审计均已签字；Chrome/Edge/Firefox/WebKit 矩阵与 iOS Safari 真机冒烟通过。部署目标为阿里云 ECS + Nginx，见 [docs/deployment.md](docs/deployment.md)。

## 环境

- Node.js >= 22.12（当前验证版本 24.12.0）
- npm
- Chrome（E2E 主套件）；Chrome/Edge/Firefox/WebKit（浏览器矩阵）

## 命令

```bash
npm install
npm run dev           # Vite 开发服务器
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint
npm run test          # Vitest 单元/组件测试
npm run validate:data # 六协议数据、golden fixtures 与 i18n key 校验
npm run test:e2e      # Playwright 六协议、偏好、进度、深链接、搜索、快捷键、移动端与布局
npm run test:e2e:offline # 生产预览 + Service Worker 断网重载
npm run test:e2e:matrix  # Chrome/Edge/Firefox/WebKit 核心闭环
npm run build         # 类型检查 + 生产构建（含 PWA manifest/SW）
```

开发环境额外路由：

- `/devices`：设备素材预览（仅 `import.meta.env.DEV`，生产构建不注册）。

## 文档

- 需求合同：[claude.md](claude.md)
- 冻结基线：[docs/baseline/01-development-baseline.md](docs/baseline/01-development-baseline.md)
- 部署说明：[docs/deployment.md](docs/deployment.md)
- C1.5 视觉审查：[docs/prototype/c1.5-visual-review.md](docs/prototype/c1.5-visual-review.md)
- 拓扑构建规则：[docs/prototype/topology-construction-rules.md](docs/prototype/topology-construction-rules.md)
- 六协议参考对齐审计：[docs/prototype/reference-alignment-audit.md](docs/prototype/reference-alignment-audit.md)
- C2 TCP 复核：[docs/prototype/c2-tcp-review.md](docs/prototype/c2-tcp-review.md)
- C2 TLS 复核：[docs/prototype/c2-tls-review.md](docs/prototype/c2-tls-review.md)
- C2 HTTP/1.1 复核：[docs/prototype/c2-http1-review.md](docs/prototype/c2-http1-review.md)
- C2 HTTP/2 复核：[docs/prototype/c2-http2-review.md](docs/prototype/c2-http2-review.md)
- C2 HTTP/3 复核：[docs/prototype/c2-http3-review.md](docs/prototype/c2-http3-review.md)
- 技能治理：[docs/governance/skills-policy.md](docs/governance/skills-policy.md)
- 参考站研究：[docs/research/01-reference-overview.md](docs/research/01-reference-overview.md)

## C1.5 范围

已建立：

- 三列工作台：左栏通高协议目录 + 步骤；中上网络/时序画布；右侧概览/步骤详情；底部跨中+右控制台。
- 中上画布顶部合并协议名与网络/时序视图切换；数据包检查器点击后在画布内展开，桌面加宽为字段 + 十六进制双列。
- 右侧讲解按交互切换：默认协议概览，点击步骤切换为步骤详情，可通过“概览”返回。
- 桌面满宽，按视口高度分配；底部控制台 300–380px；1280×800 可见 5 行、1920×1080 可见 7 行数据包；检查器打开时底部控制台压缩为 220px。
- 1280/768/390/360 无页面级横向滚动；桌面无页面纵向滚动。
- DNS 流程按参考站调整为：客户端 → 路由器 → 互联网云 → DNS 解析器 / 根 / .com TLD / 权威服务器。
- 链路常态为双向虚线，仅数据包当前方向段转为实线并加粗；数据到达目标节点时图标跳动；节点圆圈已移除。
- 步骤切换驱动拓扑路径和节点状态；数据包表格标记当前步骤行，当前包自动滚入可视区。
- 设备图形直接使用用户提供的矢量与位图素材（`public/devices/`）。
- 暖纸 + 深海蓝令牌；链路/网格改为蓝色体系；深浅对比度测试。
- 当前 111 个单元/组件测试、45 条 E2E + 1 条离线 E2E；六协议 golden fixtures 与 i18n key parity 通过。

## C2 进度

已完成 **TCP**：

- 6 个步骤、14 个数据包：打开连接 → 发送数据 → 返回两个报文段（其中一个丢失）→ 发现缺口（SACK 重复 ACK）→ 重传缺口 → 关闭连接。
- TCP 首部字段：端口、Seq/Ack、Data Offset、8 个标志位、Window、Checksum、Urgent Pointer、MSS 与 SACK 选项；丢包与重传状态在数据包表中标记，丢失包动画在链路中段停止。
- 应用负载作为 opaque 层展示，不伪造明文。
- 5 组 golden fixtures；序号算术、标志组合、丢包/SACK/重传状态与 TCP checksum 断言。
- `/protocol/tcp` E2E：播放、步骤跳转、数据包检查器、刷新恢复。

已完成 **TLS**：

- 6 个步骤、6 个数据包：ClientHello → ServerHello → 证书 → Finished → 加密数据 → 关闭。
- 层结构：Ethernet II / IPv4 / TCP / TLS Record / Handshake 或 Encrypted payload。
- ClientHello：random、session ID、TLS_AES_128_GCM_SHA256、SNI、supported_versions、signature_algorithms、x25519 key share、ALPN h2。
- ServerHello：TLS 1.3、x25519 key share、会话 ID echo。
- 证书/Finished/加密数据/关闭只展示 opaque 负载，不伪造证书明文。
- 3 组 golden fixtures；`/protocol/tls` E2E 覆盖明文 Handshake 和 opaque 记录。

已完成 **HTTP/1.1**：

- 5 个步骤、7 个数据包：客户端请求、DNS 解析、TCP 连接、HTTP 交换、页面渲染（DNS 2 + TCP 3 + HTTP 2）。
- 请求：`GET / HTTP/1.1`、Host、User-Agent、Accept、Connection。
- 响应：`200 OK`、Date、Content-Type、`Content-Length: 42`、HTML 正文、Connection: close。
- 层结构：Ethernet II / IPv4 / TCP / HTTP/1.1（文本）。
- 3 组 golden fixtures：DNS 查询/响应、请求行与头部、响应状态行与头部。
- `/protocol/http1` E2E 覆盖请求/响应检查器和 Content-Length。

已完成 **HTTP/2**：

- 6 个步骤、7 个数据包：前言/SETTINGS、流 1 HEADERS、流 3 HEADERS、流 1 HEADERS+DATA、流 3 HEADERS+DATA、WINDOW_UPDATE+GOAWAY。
- h2c prior knowledge；说明生产环境通常 over TLS。
- 帧头字段：Length(24)、Type、Flags、R、Stream ID(31)。
- SETTINGS、HEADERS、DATA、WINDOW_UPDATE、GOAWAY。
- HPACK 编码块作为 opaque 层展示，不伪装成明文。
- 两条并发流（1 和 3）在同一条 TCP 连接上交错。
- 3 组 golden fixtures；`/protocol/http2` E2E 覆盖双流、DATA 和 HPACK opaque。

已完成 **HTTP/3**：

- 6 个步骤、10 个数据包：选择 HTTP/3、INITIAL、SERVER HELLO/证书、FINISHED + GET、响应、新网络（连接迁移）。
- QUIC 长头/短头、Version、DCID/SCID、Packet Number、Length varint。
- QUIC payload 全部 opaque；HTTP/3 HEADERS/DATA、stream ID、QPACK 仅作为教学说明，不伪造解密字节。
- UDP 443、IPv4 与 UDP checksum。
- 3 组 golden fixtures：Initial、Handshake、1-RTT；断言 QUIC 头、包号、加密边界与 checksum。
- `/protocol/http3` E2E 覆盖 Initial、1-RTT 和 opaque payload。

C2 六协议均已完成，五份复核记录已于 2026-12-08 通过人工签字并合入 `main`。

## C3 进度

已完成：

- **主题**：浅色/深色切换；`data-theme`、`color-scheme`、`theme-color` 同步；首屏绘制前应用存储偏好，刷新保持。
- **语言**：zh/en 顶栏切换；偏好 → 浏览器语言 → zh；同步 `html lang`；无 raw key。
- **响应式**：<768 目录为抽屉（遮罩、Esc、焦点陷阱、滚动锁、焦点恢复）；<768 检查器为全屏模态；768 及以上保持工作台布局。
- **进度**：步骤跳转只标记当前步骤；单步/播放越过步骤边界标记 seen；完成需要全部步骤；刷新恢复；可重置。
- **PWA 离线**：`vite-plugin-pwa` + Workbox；manifest、自有图标、预缓存 47 项；断网重载后 6 协议仍可打开并完成 DNS 闭环；顶栏显示离线状态。

验证：`npm run test:e2e:offline` 使用生产构建 + preview，等待 Service Worker 接管后断网重载。

## C4 进度

- **深链接**：`/protocol/:id/step/:index` 可还原协议、步骤和网络/时序视图；步骤点击、概览返回与视图切换同步 URL；无效步骤回退概览。
- **快捷键**：Space、←/→、S、1–9、L、F、Ctrl/Cmd+K、?；输入框聚焦时忽略；`?` 或顶栏按钮打开快捷键帮助面板。
- **命令面板搜索**：Ctrl/Cmd+K 打开；搜索协议、步骤和字段，支持中英文与键盘上下选择；字段结果可直接打开对应数据包并选中字段。
- **专注模式**：隐藏目录与右栏，保留时间轴和数据包表格；`F` 或顶栏按钮进入/退出。
- **目录折叠**：桌面/平板折叠目录并持久化到 `packetlens:preferences:v1`；移动端 `L` 切换抽屉。
- **进度汇总**：首页显示已完成/进行中协议数，并可直接继续上次步骤。

当前验证：`npm run test:e2e` 覆盖六协议、偏好、进度、深链接、搜索、快捷键、移动端、axe 和 5 个布局断点。

## C5 进度

- **可访问性**：axe（WCAG A/AA 标签）覆盖首页、协议工作台、步骤详情、检查器、命令面板、帮助、深色主题、移动端抽屉；当前无 serious/critical。
- **屏幕阅读器**：暂停时通过 `aria-live` 宣告当前步骤与数据包；数据包滚动区可键盘聚焦。
- **减少动效**：`prefers-reduced-motion` 下隐藏飞行包、保留静态位置，核心闭环可用。
- **性能**：首屏 JS 约 172.06 KB gzip（目标 ≤250 KB）；LCP 约 728 ms、CLS 0、1 次约 55 ms 长任务；详见 [docs/performance.md](docs/performance.md)。
- **浏览器矩阵**：Chrome/Edge/Firefox/WebKit 核心闭环全部通过；iOS Safari 真机手工冒烟通过。
- **验收矩阵**：[docs/acceptance/p0-matrix.md](docs/acceptance/p0-matrix.md)，项目负责人已签字。

## P1 优化与扩展

- **WCAG 2.2 AA**：axe 扩展为 WCAG 2.2 A/AA 并启用 `target-size`，当前零违规；新增路由标题/焦点、快捷键开关、tab 键盘行为、对话框栈与 SVG 描述。人工读屏与 200% 缩放已签字，见 [docs/acceptance/p1-wcag-2.2-aa.md](docs/acceptance/p1-wcag-2.2-aa.md)。
- **移动拓扑**：≤1023px 使用分层紧凑布局，四节点协议纵向排列，DNS 四角色 2×2；标签接近 1:1，桌面布局不变。
- **拆包**：路由与命令面板按需加载，首页使用轻量协议清单；入口 473.94 KB minified / 147.30 KB gzip，`/protocol/dns` 首屏约 174.7 KB gzip，无 500 KB 告警。
- **验证**：30 个单元测试文件 / 111 用例、45 条 E2E、离线搜索、四浏览器矩阵通过。
- **体验优化**：时间轴按 50× 放慢（DNS 5.00 s、TCP 9.00 s）；数据包序号按控制/请求/响应语义着色并带图例；右栏新增流程、数据概览与协议层。
- **方向性传输动画**：链路常态为双向虚线，仅数据包当前方向段转为实线；圆球严格沿实际 `forward` / `backward` 连线移动，当前段强高亮、已走过段淡色实线，反向线不点亮；到达后由播放时钟驱动节点弹跳，线恢复虚线；单步、下一包和整体播放共用同一时钟。六协议当前无重叠 in-flight 包，采用单主球方案。

## 部署

阿里云 ECS + Nginx 的构建、上传、SPA 回退、Service Worker 缓存策略与上线验收见 [docs/deployment.md](docs/deployment.md)。

## 许可与第三方资产

依赖与资产的用途、版本和许可证记录见 [CREDITS.md](CREDITS.md)。
