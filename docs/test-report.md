# PacketLens 测试记录

> 当前阶段：P1 三项完成并验收，发布 v1.1.0；待部署
> 日期：2026-12-08
> 环境：Node.js 24.12.0 / npm / Chrome + Edge + Firefox + WebKit（Playwright）/ iOS Safari 真机

## 1. 自动化结果

| 命令 | 结果 |
|---|---|
| `npm run typecheck` | 通过 |
| `npm run lint` | 通过 |
| `npm run test` | 30 个测试文件，111 个测试通过 |
| `npm run validate:data` | 6 个协议、580 个 zh key、580 个 en key；结构、golden fixtures、校验和通过 |
| `npm run test:e2e` | 45 条通过：六协议、主题/语言、进度、深链接、搜索、快捷键、移动端、axe、重排、路由元信息、快捷键开关、移动拓扑、reduced motion、布局（Chrome） |
| `npm run test:e2e:offline` | 1 条通过：生产预览 + Service Worker；断网重载后 6 协议可打开并完成 DNS 闭环 |
| `npm run test:e2e:matrix` | Chrome / Edge / Firefox / WebKit 4 条全部通过 |
| `npm run build` | 通过；入口 473.94 KB / 147.30 KB gzip；首屏 JS 174.7 KB；无 >500 KB chunk；PWA 预缓存 57 项 / 1126 KiB |
| `npm run format:check` | 通过 |

## 2. C1.5 覆盖

- 三列工作台：左栏通高目录 + 步骤；中上网络/时序画布；右侧概览/步骤详情；底部跨中+右控制台。
- 画布顶栏合并协议名与网络/时序切换，下方直接是拓扑或时序内容。
- 点击数据包后检查器在画布内展开；宽度 ≥600px 时字段与十六进制双列，≥900px 显示 ASCII 列；桌面打开检查器时底部控制台压缩为 220px。
- 右侧讲解默认显示协议概览；点击步骤后仅显示步骤详情，“概览”按钮返回协议概览。
- 桌面满宽，工作区按视口高度分配；底部控制台 300–380px，1280×800 可见 5 行数据包，1920×1080 可见 7 行。
- 断点：1280 三列、768 两列、390/360 单列；无页面级横向滚动；桌面无页面级纵向滚动。
- DNS 流程按参考站调整：
  - 节点：client、router、internet、resolver、root、tld、authoritative。
  - 地址：192.168.1.10 / 192.168.1.1 / 8.8.8.8 / 198.41.0.4 / 192.5.6.30 / 198.51.100.53。
  - 包路由写入 `routeNodeIds`，经过路由器与互联网云。
- 链路双向箭头；当前传输方向加粗，wired / wireless / logical 线型。
- 节点按步骤显示 source / destination / active / idle；未参与节点降透明度；不用圆圈。
- 步骤切换后拓扑显示该步骤的包路由；打开检查器时以选中包为准。
- 数据到达目标节点时图标跳动；`prefers-reduced-motion` 下关闭。
- 数据包表格固定列宽、源/目的显示名称 + IP，当前行自动滚入可视区，当前步骤行弱高亮。
- 设备使用用户素材：client SVG，其余透明 WebP。
- 检查器在画布内占用更大宽度；窄视口下按单列展示并在画布内滚动。
- 进度、播放、表格、时序、检查器与 DNS golden fixtures 保持通过；新增跳转不记 seen、步骤行同步等回归测试。

## 2.1 C2 TCP 覆盖

- `/protocol/tcp` 场景：客户端 → 路由器 → 互联网 → Web 服务器。
- 6 个步骤、14 个数据包：打开连接、发送数据、返回两个报文段（其中一个丢失）、发现缺口（SACK 重复 ACK）、重传缺口、关闭连接。
- TCP 首部：端口、Seq/Ack、Data Offset、CWR/ECE/URG/ACK/PSH/RST/SYN/FIN、Window、Checksum、Urgent Pointer；SYN/SYN-ACK 含 MSS 选项，重复 ACK 含 SACK 块。
- 应用负载为 78 字节 opaque 层；第 6 个包标记丢失并在链路中段停止，第 9 个包标记为重传。
- 5 组 golden fixtures：
  - 三次握手：SYN/SYN-ACK/ACK 的标志、Seq/Ack、长度与 checksum。
  - 数据：78 字节 PSH+ACK 数据段与服务器 ACK。
  - 丢包：两个服务器报文段、丢失标记与 SACK 重复 ACK。
  - 重传：只重传丢失段及最终 ACK。
  - 四次挥手：FIN+ACK/ACK/FIN+ACK/ACK 的序号算术与标志。
- 检查器默认打开最后一个含字段的层（TCP），不会一打开就停在 opaque 应用负载。
- 步骤联动、拓扑方向、表格当前行自动定位沿用 C1.5 行为。

## 2.2 C2 TLS 覆盖

- `/protocol/tls` 场景：客户端 → 路由器 → 互联网 → www.example.com。
- 6 个步骤、6 个数据包：ClientHello、ServerHello、证书、Finished、加密数据、关闭。
- 层结构：Ethernet II / IPv4 / TCP / TLS Record / Handshake 或 Encrypted payload。
- ClientHello：random、session ID、TLS_AES_128_GCM_SHA256、SNI、supported_versions、signature_algorithms、x25519 key share、ALPN h2。
- ServerHello：TLS 1.3、cipher suite、x25519 key share、session ID echo。
- 加密记录：外层 content type 23，负载 `opaque: true` 且无字段；不伪造 Certificate/Finished 明文。
- 3 组 golden fixtures：ClientHello、ServerHello、证书记录；断言 record/handshake 长度与 TCP checksum。
- 检查器默认打开 Handshake/TLS Record 含字段层，加密 payload 单独作为 opaque 层展示。

## 2.3 C2 HTTP/1.1 覆盖

- `/protocol/http1` 场景：客户端 → 路由器 → 互联网 → DNS 解析器 / Web 服务器。
- 5 个步骤、7 个数据包：客户端请求、DNS 解析、TCP 连接、HTTP 交换、页面渲染（DNS 2 + TCP 3 + HTTP 2）。
- 请求：`GET / HTTP/1.1`、Host、User-Agent、Accept、Connection。
- 响应：`200 OK`、Date、Content-Type、`Content-Length: 42`、42 字节 HTML 正文、Connection: close。
- 层结构：Ethernet II / IPv4 / TCP / HTTP/1.1（文本）。
- 3 组 golden fixtures：DNS 查询/响应、请求行与头部、响应状态行与头部；断言 Content-Length 与正文长度一致。
- `/protocol/http1` E2E 覆盖请求行、Content-Length 字段和检查器。

## 2.4 C2 HTTP/2 覆盖

- `/protocol/http2` 场景：客户端 → 路由器 → 互联网 → HTTP/2 服务器。
- 参考站没有 HTTP/2 独立页面，按 RFC 9113/7541 构建；例外记录见 `docs/prototype/c2-http2-review.md`。
- 6 个步骤、7 个数据包：前言/SETTINGS、流 1/3 HEADERS、流 1/3 HEADERS+DATA、WINDOW_UPDATE+GOAWAY。
- 帧头：Length(24)、Type、Flags、R、Stream ID(31)。
- SETTINGS：MAX_CONCURRENT_STREAMS、INITIAL_WINDOW_SIZE、MAX_FRAME_SIZE。
- 流 1/3 并发，HPACK block 为 opaque；DATA 正文为明文教学值。
- WINDOW_UPDATE 增加 1024；GOAWAY last stream 3 / NO_ERROR。
- 3 组 golden fixtures：前言/SETTINGS、双流 HEADERS/DATA、流控/关闭。
- `/protocol/http2` E2E 覆盖双流 DATA、HTTP/2 HEADERS 与 HPACK opaque。

## 2.5 C2 HTTP/3 覆盖

- `/protocol/http3` 场景：客户端 → 路由器 → 互联网 → www.example.com。
- 6 个步骤、10 个数据包：选择 HTTP/3、INITIAL、SERVER HELLO/证书、FINISHED + GET、响应、新网络（连接迁移）。
- QUIC 长头/短头、Version、DCID/SCID、Packet Number、Length varint。
- QUIC payload 全部 `opaque`；HTTP/3 HEADERS/DATA/QPACK 只作为教学说明，不伪造解密字段。
- 3 组 golden fixtures：Initial、Handshake、1-RTT；断言 QUIC 头、包号、payload 边界与 UDP checksum。
- `/protocol/http3` E2E 覆盖 Initial 头、1-RTT 短头、QPACK 文案和 opaque 层。

## 2.6 C3 覆盖

- 主题：`light`/`dark` 令牌完整；`index.html` 在首屏绘制前读取偏好并设置 `data-theme`；顶栏切换立即写入 `packetlens:preferences:v1`，刷新保持。
- 语言：偏好优先，其次浏览器 zh/en，最后 zh；顶栏切换后同步 `html lang`、文案与 `theme-color`；无 raw key。
- 响应式：<768 目录改为抽屉，支持遮罩、Esc、关闭按钮、焦点陷阱、滚动锁和触发按钮焦点恢复；选中协议/步骤后自动关闭。
- 检查器：桌面为画布内嵌面板；<768 为全屏模态（390×844 实测覆盖视口），支持 Esc、焦点恢复和滚动锁。
- 进度：点击步骤只标记该步骤；单步越过步骤 `endMs`（含恰好相等）标记 seen；完成需要全部步骤 seen；刷新恢复；重置清空。
- PWA：`vite-plugin-pwa` 生成 manifest 与 Workbox Service Worker；预缓存 app shell、6 协议资源、设备素材与图标；生产构建注册 SW，离线显示顶栏提示。

截图：[浅色 1280](prototype/screenshots/c3-light-1280.png)、[深色 1280](prototype/screenshots/c3-dark-1280.png)、[英文深色 1280](prototype/screenshots/c3-en-dark-1280.png)、[移动端抽屉 390](prototype/screenshots/c3-mobile-drawer-390.png)、[移动端全屏检查器 390](prototype/screenshots/c3-mobile-inspector-390.png)。

## 2.7 C4 覆盖

- 深链接：`/protocol/:id/step/:index` + 可选 `?view=sequence`；步骤、概览、视图切换同步 URL；无效步骤回退概览；深链接只标记目标步骤。
- 快捷键：Space、←/→、S、1–9、L、F、Ctrl/Cmd+K、?；输入框、按钮和链接聚焦时忽略；帮助面板列出全部快捷键。
- 命令面板：协议、步骤、字段三类结果；中英文关键词；上下键选择、Enter 打开、Esc 关闭；字段结果携带 `packet` 与 `field` 参数，直接打开检查器并选中字段。
- 专注模式：隐藏目录与右栏，保留画布、时间轴和数据包表格；`F` 或顶栏按钮切换。
- 目录折叠：`sidebarOpen` 持久化；桌面/平板隐藏目录列，移动端 `L` 切换抽屉。
- 进度汇总：首页显示已完成/进行中协议数，继续学习链接指向上次协议的步骤深链接。

截图：[命令面板 1280](prototype/screenshots/c4-search-1280.png)、[快捷键帮助 1280](prototype/screenshots/c4-shortcuts-1280.png)、[专注模式 1280](prototype/screenshots/c4-focus-1280.png)、[目录折叠 1280](prototype/screenshots/c4-sidebar-collapsed-1280.png)、[首页进度 1280](prototype/screenshots/c4-home-progress-1280.png)、[移动端搜索 390](prototype/screenshots/c4-mobile-search-390.png)。

## 2.8 C5 覆盖

- 可访问性：`tests/e2e/a11y.spec.ts` 对首页、DNS 概览、步骤详情、检查器、命令面板、快捷键帮助、深色主题、移动端抽屉执行 axe（WCAG A/AA 标签），当前无 serious/critical。
- 键盘与焦点：搜索触发按钮名称匹配、数据包滚动区可聚焦、对话框焦点陷阱、Esc 关闭、焦点恢复。
- 屏幕阅读器：`aria-live` 在暂停状态宣告当前步骤与当前数据包。
- 减少动效：`reduced-motion.spec.ts` 断言飞行包隐藏、静态包显示，播放/步骤/检查器闭环可用。
- 性能：`docs/performance.md` 记录 LCP、CLS、长任务、首屏 JS 与播放 FPS；首屏 JS 171.6 KB gzip，低于 250 KB 目标。
- 浏览器矩阵：`playwright.matrix.config.ts` 覆盖 Chrome/Edge/Firefox/WebKit；4 个浏览器全部通过；iOS Safari 真机手工冒烟通过。
- P0 矩阵：[docs/acceptance/p0-matrix.md](../acceptance/p0-matrix.md)。

## 2.9 P1 无障碍覆盖

- axe 规则集扩展为 WCAG 2.2 A/AA，显式启用 `target-size`，断言零违规。
- 扫描范围扩展到时序图、专注模式、320px 工作区、390px 全屏检查器/面板/帮助与堆叠对话框。
- 修复：idle 拓扑标签对比度、离线徽标、交互控件边框、焦点指示、sticky 表头遮挡、24px 目标尺寸、移动端帮助入口。
- 新增：路由标题与顶层路由焦点/宣告、持久化单键快捷键开关、完整 tab 键盘行为、对话框栈、SVG 描述。
- 新增测试：`a11y-reflow.spec.ts`、`route-meta.spec.ts`、`keyboard-a11y.spec.ts`，以及 tabs/dialog-stack/error-fallback 单测。
- 人工审计记录：[docs/acceptance/p1-wcag-2.2-aa.md](../acceptance/p1-wcag-2.2-aa.md)。

## 2.10 P1 移动拓扑覆盖

- 新增 `src/engines/topology/layout.ts`：桌面保持原始坐标；≤1023px 使用分层紧凑布局。
- 四节点协议纵向排列；DNS 的 resolver/root/tld/authoritative 排成 2×2，保留星形语义。
- 箭头裁剪改为按设备包围盒计算，避免纵向链路箭头进入 72px 图标。
- 移动画布最大宽度 520px，标签接近 1:1 渲染，页面保持无横向滚动。
- 新增 `topology-layout.test.ts`、`topology-mobile.spec.ts`；刷新六协议 390px 与 DNS 768px 截图。

## 2.11 P1 拆包覆盖

- 路由 `HomeRoute`、`ProtocolRoute`、DEV 设备页改为 `React.lazy` + `Suspense`。
- 命令面板改为按需加载，搜索按钮悬停/聚焦与 idle 时预取。
- 首页改用 `src/data/manifest.ts` 轻量元数据，不再拉取六协议完整定义。
- Rolldown 自动拆分协议路由、协议数据、面板与入口 chunk；入口 473.94 KB minified。
- 加载态提供 `role="status"` 与隐藏 `h1`，避免懒加载期间出现无标题页面。
- 离线 E2E 增加断网后打开命令面板并搜索 TLS。

## 2.12 体验优化

- **播放时间**：六协议时间轴统一放慢 50 倍，保留原有相对时序；DNS 5.00 s、HTTP/TLS 6.00 s、TCP 9.00 s。
- **时间格式**：`formatMs` 在 ≥1000ms 时显示秒，步骤详情、时间轴与数据包表格一致。
- **数据包颜色**：序号按交互语义着色——控制/握手绿、请求/查询暖黄、响应/回答灰紫；DNS 查询与响应不再统一为蓝色，表格右上保留语义图例。
- **字体**：正文默认字重 500；拓扑节点名 700、地址 600；协议要点、流程时间与表格文本加粗。
- **协议概览**：新增流程一览（步骤与时间窗口）、数据概览（步骤/数据包/总字节/时长）与协议层标签，填充右栏空白。
- **拓扑数据流**：活动链路按包的控制/请求/响应语义着色，飞行包改为带光晕、尾迹与脉冲的圆球；减少动效下仍回退为静态包。
- 新增 `packet-accent.test.ts`，拓扑与概览单测同步扩展。

## 2.13 方向性连线传输动画

- 新增 `src/engines/topology/edges.ts`：集中计算 `forward` / `backward` 两条实际渲染连线，渲染器与动画共用同一几何函数。
- 每个方向获得派生的 `edgeId`（`link.id:forward|backward`），数据包相邻节点映射到实际 `SceneLink` 和方向。
- 圆球位置由 `getTransferFrame` 沿方向性连线插值，不再使用节点中心直线轨迹。
- 链路常态保持双向虚线，步骤路径强调也只加粗/着色；只有数据包当前所在方向段转为实线，已走过的段保留淡色实线，反向线不会同时点亮。
- 六协议数据审计结果：当前不存在时间重叠的 in-flight 包，因此采用单主球；选择逻辑仍按最新 `sendMs` 取主包，后续出现重叠时可扩展次级标记。
- 当前方向线使用数据包类型颜色；到达后线恢复，由时间驱动的 `getArrivalBounce` 触发目标节点弹跳。
- 标记为 `delivery: 'lost'` 的包在链路中段停止并消失，不触发到达弹跳；`retransmissionOf` 包按正常路径移动，表格显示“丢失/重传”状态。
- 单步 / 下一包改为 `playUntil`：同一 rAF 时钟先走完传输，再在到达点停留 480ms 完成弹跳，时间轴不进入下一步骤，然后暂停。
- 新增 `topology-edges.test.ts`、`transfer-animation.spec.ts`，覆盖正向/反向、常态虚线/传输段实线、单段、暂停/继续、单步、重置与协议切换。

## 3. E2E 场景

`tests/e2e/dns.spec.ts`：

1. 打开 `/protocol/dns`，确认标题、5 个步骤、初始无数据包。
2. 播放到 5.00 s，确认 8 个数据包出现，进度标记为已完成。
3. 跳转到第 3 步（1.10 s），确认 3 个可见数据包。
4. 点击当前数据包行，打开检查器，切换到 DNS 层，点击字段，确认字段详情。
5. 刷新页面，确认恢复到第 3 步和 1.10 s。

`tests/e2e/tcp.spec.ts`：

1. 打开 `/protocol/tcp`，确认标题、6 个步骤、初始无数据包。
2. 播放到 9.00 s，确认 14 个数据包、“丢失/重传”状态和“已完成”。
3. 跳到第 4 步（5.00 s），确认 7 个可见包。
4. 点击数据包，检查器默认 TCP 层；查看 Seq 字段详情。
5. 刷新后按深链接步骤恢复（5.00 s）。

`tests/e2e/tls.spec.ts`：

1. 打开 `/protocol/tls`，确认标题、6 个步骤、初始无数据包。
2. 播放到 6.00 s，确认 6 个数据包和“已完成”。
3. 跳到第 4 步（3.00 s），确认 3 个可见包。
4. 打开 ClientHello，确认默认 Handshake 层与 SNI 字段。
5. 打开加密握手包，确认 TLS Record 层和 opaque Encrypted handshake 层无字段。

`tests/e2e/http1.spec.ts`：

1. 打开 `/protocol/http1`，确认标题、5 个步骤、初始无数据包。
2. 播放到 5.00 s，确认 7 个数据包和“已完成”。
3. 打开 GET 请求包，确认 HTTP/1.1 层与请求行；打开响应包确认 Content-Length 与正文长度 42。
4. 跳到 TCP 连接步骤（1.80 s），确认 2 个可见 DNS 包。

`tests/e2e/http2.spec.ts`：

1. 打开 `/protocol/http2`，确认标题、6 个步骤、初始无数据包。
2. 播放到 6.00 s，确认 7 个数据包和“已完成”。
3. 打开流 1 响应，确认 DATA 正文和 HTTP/2 HEADERS 的 Stream ID。
4. 打开流 1 请求，确认 HEADERS 层与 HPACK opaque 层无字段。

`tests/e2e/http3.spec.ts`：

1. 打开 `/protocol/http3`，确认标题、6 个步骤、初始无数据包。
2. 播放到 6.00 s，确认 10 个数据包和“已完成”。
3. 打开 1-RTT GET 包，确认 QUIC Packet 层、Packet Number 2 与短头。
4. 打开 Encrypted 1-RTT payload，确认 opaque 层无字段。

`tests/e2e/preferences.spec.ts`：

1. 切换深色主题，确认 `data-theme` 与背景计算样式变化。
2. 刷新后保持深色；切换语言到 en，确认 `html lang`、概览与目录文案。
3. 刷新后保持 en，切回中文；断言无 raw key。

`tests/e2e/mobile.spec.ts`：

1. 390px 下目录默认隐藏，点“目录”打开抽屉，确认 `aria-modal`、焦点进入、body 滚动锁定。
2. 点击遮罩关闭；重新打开后点击步骤，确认抽屉关闭并显示步骤详情，焦点回到触发按钮。
3. 点击数据包，确认检查器全屏覆盖 390×844；Esc 关闭、焦点回到数据包行、滚动锁解除。

`tests/e2e/progress.spec.ts`：

1. 点击第 4 步，确认只标记 1 个 seen；刷新后保持；重置清空。
2. 连续单步越过 4 个步骤，确认 4.60 s 时为 4/5 且未完成；播放到 5.00 s 后完成。

`tests/e2e/a11y.spec.ts`：

1. axe 扫描首页、DNS 概览、步骤详情、检查器、命令面板、快捷键帮助。
2. 扫描深色主题和 390px 移动端工作区、目录抽屉。
3. 断言无 serious/critical 违规。

`tests/e2e/reduced-motion.spec.ts`：

1. `emulateMedia({ reducedMotion: 'reduce' })` 后断言飞行包隐藏、静态包可见。
2. 播放、步骤跳转、检查器打开闭环仍可用。

`tests/matrix/core.spec.ts`（`npm run test:e2e:matrix`）：

1. Chrome/Edge/Firefox/WebKit 跑首页 → DNS 播放 → 步骤 → 检查器 → 字段 → 搜索 → 主题。
2. 4 个浏览器项目全部通过；iOS Safari 真机手工冒烟另行记录。

`tests/e2e/deeplink.spec.ts`：

1. 直接打开 `/protocol/dns/step/3?view=sequence`，确认步骤、时序视图和时间。
2. 返回概览、点击步骤，确认 URL 同步；刷新保持深链接。
3. 无效步骤回退到协议概览。

`tests/e2e/search.spec.ts`：

1. Ctrl+K 打开命令面板，搜索 `tls` 并跳转。
2. 搜索步骤 `根服务器`，跳转到 `/protocol/dns/step/2`。
3. 搜索字段 `事务 ID`，确认检查器打开并选中该字段。
4. Esc 关闭面板。

`tests/e2e/shortcuts.spec.ts`：

1. `?` 与顶栏按钮打开/关闭快捷键帮助。
2. Space 播放、←/→ 切换数据包、数字键跳步骤。
3. `L` 折叠目录并在刷新后保持；`F` 进入/退出专注模式。

`tests/e2e/home.spec.ts`：

1. 无进度时显示 DNS 入口。
2. 打开步骤后返回首页，显示已完成/进行中数量与继续学习链接；点击后回到对应步骤。

`tests/e2e/layout.spec.ts`：

- 1920/1280/768/390/360 下断言 `scrollWidth <= clientWidth`。
- 1920/1280 断言桌面无页面纵向滚动；1280 目录 280–320、右栏 320–360、底部 300–400，且底部跨中+右。
- 1920 可见数据行 ≥7，1280 可见数据行 ≥5；当前包行始终在表格可视区。
- <768 断言目录隐藏、目录触发按钮可见；切换时序、打开检查器后再次断言无页面横向滚动。

`tests/offline/offline.spec.ts`（`npm run test:e2e:offline`）：

1. 生产构建 + preview 首次加载，等待 Service Worker 激活并接管页面。
2. 断网重载，确认应用、离线提示和 DNS 播放闭环可用。
3. 断网访问 6 个协议路径，确认标题均正常渲染。

## 4. 已知限制

- E2E 主套件跑本机 Chrome；矩阵配置覆盖 Edge/Firefox/WebKit 且 4 个浏览器全部通过；iOS Safari 真机手工冒烟已于 2026-12-08 通过。
- 入口 chunk 473.94 KB minified / 147.30 KB gzip；协议路由、协议数据与命令面板按需加载，无 500 KB 告警；`/protocol/dns` 首屏 JS 约 174.7 KB gzip。
- 1280×800 下画布内检查器仍可能内部滚动；移动端已改为全屏层。
- 390px 与 768px 拓扑使用分层紧凑布局；1024px 及以上保持桌面布局。移动端画布纵向变长，页面可正常纵向滚动。
- axe 已扩展为 WCAG 2.2 A/AA 全量标签并启用 `target-size`，当前零违规；NVDA/VoiceOver、真实 200% 缩放等人工审计已于 2026-12-08 签字通过，见 [docs/acceptance/p1-wcag-2.2-aa.md](../acceptance/p1-wcag-2.2-aa.md)。
- 性能数据来自本地 headless Chrome；FPS 53–58，目标设备有头浏览器仍需人工复测。
- 搜索字段结果按“协议 + 字段名”去重，同一字段出现在多个包时只保留首个位置；需要逐包定位时仍使用数据包表格。
- `vite-plugin-pwa` 带入的开发依赖有 4 个 moderate 级 glob/minimatch 告警；生产依赖 `npm audit --omit=dev` 为 0。
- 设备素材来自用户提供的参考图；PWA 图标为本项目自绘。来源与授权记录见 `CREDITS.md`。
