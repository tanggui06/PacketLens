# Protocol Explorer Alpha 参考站概览

> 只读探索记录  
> 探索日期：2026-12-06  
> 目标站点：<https://protocol-explorer-alpha.vercel.app/>  
> 探索方式：Playwright MCP（Chromium，只读操作）  
> 说明：本文只记录实际观察到的内容；未确认项在文末单独列出。

## 1. 连接与加载确认

| 检查项 | 结果 |
|---|---|
| Playwright MCP | 已连接，浏览器工具可用 |
| 初始标签页 | `about:blank`（1 个标签页） |
| 导航结果 | 成功打开目标站点 |
| 页面标题 | `Protocol Explorer · Learn how the internet works` |
| 当前 URL | `https://protocol-explorer-alpha.vercel.app/` |
| 默认语言 | 简体中文（ZH） |
| 默认主题 | 浅色 |
| 桌面视口 | 1699 × 935 |
| 移动视口（补充验证） | 390 × 844 |

补充观察：同一台机器上命令行 `curl` 请求该域名时 443 端口连接超时，而 Playwright 浏览器可以成功加载页面。浏览器与命令行使用了不同的网络路径（具体代理配置未检查），因此本次探索以浏览器内的实际加载结果为准。

## 2. 总体结论

- **单 URL 客户端应用**：切换协议、切换到“时序”视图、打开数据包检查器、打开搜索等操作都不会改变地址栏 URL；未观察到路由或可分享的深链接。
- **协议规模**：共 39 个协议条目，分为三类：
  - 基础 11
  - 应用 19
  - 安全 9
- **核心信息架构**：协议列表（侧边栏）× 网络拓扑/时序图 × 协议概览 × 数据包流表格。
- **持久化状态**：页面使用 `localStorage` 保存偏好，观察到的键为：
  - `protocol-explorer:theme`
  - `protocol-explorer:view`
  - `protocol-explorer:list`（侧栏展开状态，观察到的值为 `"0"`）
  - `protocol-explorer:progress:v1`（学习进度）
  - `protocol-explorer:lang`
  - `protocol-explorer:focus`
- **学习进度结构（观察到的 JSON 示例）**：
  ```json
  {"http":{"seen":[],"done":false},"dns":{"seen":[],"done":false},"tls":{"seen":[0],"done":false}}
  ```
  `seen` 记录已查看的步骤序号，`done` 表示是否完成；查看步骤详情会向 `seen` 写入对应序号。
- **网络请求**：本次操作范围内未观察到非静态请求（未触发 XHR/fetch 业务接口）。
- **控制台**：存在 1 条错误：`<svg> attribute viewBox: Expected number, "NaN NaN NaN NaN"`。页面功能未因此中断。
- **国际化**：语言菜单共 22 种语言（详见 4.11）。
- **课程入口**：侧边栏中的协议条目 + 展开后的编号步骤，构成该站的“课程/步骤”入口。

## 3. 页面与视图清单

> 本站只有一个真实页面（`/`），其余均为客户端状态或浮层。下表“页面 URL”均指浏览器地址栏实际值。

| # | 页面 / 视图 | 页面 URL | 形态 | 已确认 |
|---|---|---|---|---|
| 1 | 首页（HTTP 默认视图） | `https://protocol-explorer-alpha.vercel.app/` | 页面 | ✅ |
| 2 | 协议列表侧栏 | 同上 | 可折叠面板 | ✅ |
| 3 | DNS 协议详情 | 同上 | 客户端状态 | ✅ |
| 4 | TLS/SSL 协议详情 | 同上 | 客户端状态 | ✅ |
| 5 | WireGuard 协议详情（抽样） | 同上 | 客户端状态 | ✅ |
| 6 | 时序视图 | 同上 | 标签状态 | ✅ |
| 7 | 数据包检查器 | 同上 | 浮层 | ✅ |
| 8 | 步骤详情 | 同上 | 面板状态 | ✅ |
| 9 | 搜索对话框 | 同上 | 模态框 | ✅ |
| 10 | 键盘快捷键对话框 | 同上 | 模态框 | ✅ |
| 11 | 语言菜单 | 同上 | 弹出菜单 | ✅ |
| 12 | 主题模式（浅色/深色） | 同上 | 全局状态 | ✅ |
| 13 | 视图模式（网络/时序/仅显示图/全屏） | 同上 | 视图状态 | 部分 ✅（全屏未执行） |
| 14 | 移动端布局 | 同上 | 响应式状态 | 部分 ✅（390×844） |

## 4. 逐页记录

### 4.1 首页（HTTP 默认视图）

- **页面名称**：Protocol Explorer 首页 / HTTP 协议视图
- **页面 URL**：`https://protocol-explorer-alpha.vercel.app/`
- **页面主要区域**：
  - 顶部横幅（品牌、协议按钮、OSI 层指示、搜索、视图控制、设计者链接、语言、主题）
  - 网络拓扑图（默认“网络”标签）
  - 右侧“协议概览”（HTTP）
  - 底部“数据包流”（播放控制 + 数据包表格）
- **核心 UI 组件**：
  - 品牌标题 `PROTOCOL EXPLORER` + 副标题“了解互联网如何运作”
  - OSI 层指示器（1–7，当前高亮第 7 层“应用层”）
  - 搜索按钮（`Ctrl K`）
  - 视图控制：隐藏协议列表（L）、仅显示图（D）、全屏（F）、键盘快捷键（?）
  - 语言按钮（ZH）、浅色/深色模式按钮
  - 网络图与“网络/时序”标签页
  - 协议概览（名称、状态徽章、描述、键值信息表）
  - 数据包表格（序号/时间/源地址/目的地址/协议/信息/大小）
- **主要交互入口**：协议列表、视图标签、播放/单步/重置、数据包行点击、顶栏搜索/语言/主题/视图控制。
- **观察到的内容**：
  - HTTP 概览字段：层=应用层（第 7 层）；默认端口=80（HTTPS: 443）；传输层=TCP；数据格式=文本（头部+可选正文）；常用方法=GET, POST, PUT, DELETE, HEAD；定义于=RFC 9110, RFC 9112。
  - 数据包流共 7 行：DNS 查询/响应、TCP 三次握手（SYN、SYN+ACK、ACK）、HTTP GET 请求、HTTP 200 响应。
  - 状态徽章显示“学习中”。
- **截图**：[01-home-full.png](screenshots/01-home-full.png)

### 4.2 协议列表侧栏

- **页面名称**：互联网协议（协议列表）
- **页面 URL**：同上（浮层，不改变 URL）
- **页面主要区域**：左侧整高侧栏，覆盖/挤压页面内容。
- **核心 UI 组件**：
  - 标题“互联网协议”与关闭按钮
  - 分类标签：全部 39、基础 11、应用 19、安全 9
  - 可滚动协议列表；每项为“协议缩写 + 一句话说明 + 展开箭头”
  - 当前协议展开后显示编号步骤列表（标题 + 一句话说明）
- **主要交互入口**：顶栏“协议”按钮、快捷键 `L`；分类标签切换；协议项展开/选择；步骤项点击。
- **观察到的内容**：选中协议有红色描边；当前协议展开显示步骤（HTTP 5 步、DNS 5 步、TLS/SSL 6 步、WireGuard 6 步）。
- **截图**：[02-sidebar-protocols.png](screenshots/02-sidebar-protocols.png)、[12-security-category.png](screenshots/12-security-category.png)

### 4.3 DNS 协议详情

- **页面名称**：DNS（域名系统）
- **页面 URL**：同上（客户端状态）
- **页面主要区域**：网络拓扑图、右侧协议概览、底部数据包流。
- **核心 UI 组件**：与首页相同；网络图节点随协议变化。
- **主要交互入口**：网络/时序标签、播放控制、数据包行点击、步骤项点击。
- **观察到的内容**：
  - 概览字段：层=应用层（第 7 层）；端口=53，UDP（数据大时用 TCP）；转换=把名字转换为 IP 地址；层级=根 → 顶级域 → 权威；缓存=在每条记录的 TTL 期间；定义于=RFC 1034, RFC 1035。
  - 网络图可见节点：客户端 192.168.1.10、路由器 192.168.1.1、DNS 解析器 8.8.8.8、根服务器 198.41.0.4、.com 顶级域服务器 192.5.6.30、权威服务器 198.51.100.53、互联网云。
  - 数据包流共 8 行：查询解析器 → 根服务器 → 引荐 .com → 查询 TLD → 引荐 example.com → 查询权威 → 权威回答 → 返回客户端。
- **截图**：[03-protocol-dns.png](screenshots/03-protocol-dns.png)

### 4.4 TLS/SSL 协议详情

- **页面名称**：TLS/SSL（传输层安全）
- **页面 URL**：同上（客户端状态）
- **页面主要区域**：网络拓扑图、右侧协议概览、底部数据包流。
- **核心 UI 组件**：与首页相同；OSI 指示器切换为“表示层 / 第 6 层”。
- **主要交互入口**：安全分类、步骤列表、网络/时序标签、数据包检查器。
- **观察到的内容**：
  - 概览字段：位置=在 TCP 和应用之间；OSI 层=常被归入第 6 层；当前=TLS 1.3（RFC 8446）；已弃用=SSL 2/3、TLS 1.0/1.1；证明=服务器身份（证书）；端口=应用自身端口（443、993…）。
  - 数据包流共 14 行，包含 TCP 三次握手、TLS 1.3 Client Hello、Server Hello、加密握手、应用数据、close_notify、TCP FIN/ACK。
  - 步骤共 6 步：Client Hello、Server Hello、Certificate、Finished、Encrypted Data、Closing。
- **截图**：[13-tls-ssl-view.png](screenshots/13-tls-ssl-view.png)、[14-step-selected.png](screenshots/14-step-selected.png)、[15-animation-playing.png](screenshots/15-animation-playing.png)

### 4.5 WireGuard 协议详情（抽样）

- **页面名称**：WireGuard（一种现代 VPN）
- **页面 URL**：同上（客户端状态）
- **页面主要区域**：网络拓扑图、右侧协议概览、底部数据包流。
- **核心 UI 组件**：与首页相同；OSI 指示器切换为“网络层 / 第 3 层”。
- **主要交互入口**：安全分类、步骤列表、网络标签、播放控制。
- **观察到的内容**：概览字段包含层=网络层（第 3 层）、传输层=UDP（默认 51820）、握手=2 条消息 1 次往返、加密算法=Curve25519 / ChaCha20-Poly1305、身份=公钥（和 SSH 一样）、定义于=WireGuard 白皮书；数据包流 7 行；步骤 6 步。
- **截图**：[18-wireguard-after-select.png](screenshots/18-wireguard-after-select.png)

### 4.6 时序视图

- **页面名称**：时序（Sequence）
- **页面 URL**：同上（标签状态）
- **页面主要区域**：拓扑区域内的时序图；参与者列 + 时间轴 + 消息箭头。
- **核心 UI 组件**：
  - 参与者：客户端、DNS 解析器、根服务器、.com 顶级域服务器、权威服务器（DNS 场景）
  - 按步骤分段的时序箭头，带时间戳与消息标签
  - 缓存状态标注（“不在缓存中”“已缓存 · TTL 3600 秒”）
  - 图例与底部数据包流表格保持同步
- **主要交互入口**：“网络/时序”标签切换；消息节点带指针样式（见未确认项）。
- **观察到的内容**：DNS 时序图包含 8 条消息，消息类型分为“查询/引荐/回答”。
- **截图**：[04-dns-sequence-view.png](screenshots/04-dns-sequence-view.png)

### 4.7 数据包检查器

- **页面名称**：数据包检查器（Packet Inspector）
- **页面 URL**：同上（浮层，不改变 URL）
- **页面主要区域**：覆盖在拓扑图区域上的检查器面板。
- **核心 UI 组件**：
  - 头部：序号、协议、时间、源 → 目的、大小；上一个/下一个/关闭按钮
  - 场景说明：“在笔记本电脑的家庭网络上看到”
  - 协议层堆叠：Ethernet II 14 字节、IPv4 20 字节、UDP 8 字节、DNS 33 字节
  - 字段详情：字段名、值、说明；示例值带“示例”标记
  - 十六进制视图：字节偏移 + 十六进制 + ASCII；图例说明示例值与无法显示的内容
- **主要交互入口**：点击数据包表格行；上一个/下一个数据包；关闭；协议层标签（带指针样式，未验证展开行为）。
- **观察到的内容**：DNS 第 1 个数据包展开后可见 Ethernet II、IPv4、UDP、DNS 四层字段；IPv4 总长度 61 字节；十六进制区显示 75 字节内容。
- **截图**：[05-packet-inspector.png](screenshots/05-packet-inspector.png)

### 4.8 步骤详情

- **页面名称**：步骤详情（Step Details）
- **页面 URL**：同上（面板状态）
- **页面主要区域**：右侧“协议概览”位置切换为步骤详情面板。
- **核心 UI 组件**：
  - “步骤详情”标题 + “概览”返回按钮
  - “第 1 步，共 6 步”计数
  - 步骤标题、副标题、说明段落
  - 键值信息（如 TLS Client Hello 的 VERSIONS、KEY SHARES、SNI/ALPN）
- **主要交互入口**：侧边栏步骤项点击；面板“概览”返回。
- **观察到的内容**：点击 TLS 第 1 步后，时间轴回到该步骤起点，数据包流显示“线路上尚无数据包”，随后展示步骤详情；点击“概览”可恢复协议概览。
- **截图**：[14-step-selected.png](screenshots/14-step-selected.png)

### 4.9 搜索对话框

- **页面名称**：搜索协议
- **页面 URL**：同上（模态框）
- **页面主要区域**：居中模态框 + 遮罩。
- **核心 UI 组件**：
  - 输入框，占位提示“搜索协议和步骤”
  - 结果列表（协议缩写、说明、分类）
  - 底部提示：`↑` `↓` 移动、`Enter` 打开、`Esc` 关闭
- **主要交互入口**：顶栏搜索按钮或 `Ctrl K`；输入关键字过滤；上下键选择；回车打开。
- **观察到的内容**：输入 `tls` 后，结果同时包含协议（TLS/SSL、Reverse Proxy）和各协议中的 TLS 相关步骤（HTTPS 第 4 步、RADIUS 第 3 步、Reverse Proxy 第 2 步、TLS/SSL 第 1–6 步等），证明搜索覆盖步骤层级。
- **截图**：[06-search-dialog.png](screenshots/06-search-dialog.png)、[07-search-results-tls.png](screenshots/07-search-results-tls.png)

### 4.10 键盘快捷键对话框

- **页面名称**：键盘快捷键
- **页面 URL**：同上（模态框）
- **页面主要区域**：居中模态框。
- **核心 UI 组件**：分组快捷键表（播放、视图、查找、数据包检查器）+ 关闭按钮。
- **主要交互入口**：顶栏“键盘快捷键”按钮或 `?`。
- **观察到的内容**：
  - 播放：`Space` 播放/暂停、`→` 下一步、`←` 上一步、`S` 单步、`1–9` 跳转步骤、`[`/`]` 调速、`Esc` 返回概览
  - 视图：`V` 网络/时序、`D` 仅显示图、`L` 协议列表、`F` 全屏、`T` 主题
  - 查找：`Ctrl+K` 或 `/` 搜索、`N`/`P` 上/下一个协议、`?` 快捷键
  - 数据包检查器：`←`/`→` 上一个/下一个数据包、`Esc` 关闭
- **截图**：[08-keyboard-shortcuts.png](screenshots/08-keyboard-shortcuts.png)

### 4.11 语言菜单

- **页面名称**：语言
- **页面 URL**：同上（弹出菜单）
- **页面主要区域**：顶栏右侧下拉菜单。
- **核心 UI 组件**：单选菜单项；当前语言带勾选标记。
- **主要交互入口**：顶栏语言按钮（显示当前语言代码）。
- **观察到的内容**：共 22 种语言：
  English、Español、Português、Français、Italiano、Deutsch、Nederlands、Polski、Shqip、Türkçe、Bahasa Indonesia、Tiếng Việt、Ελληνικά、Українська、Русский、简体中文、繁體中文、日本語、한국어、हिन्दी、العربية、עברית。
  切换语言后，界面文案、协议说明、步骤说明、图例均随之变化；协议缩写（HTTP、TLS/SSL 等）保持不变。
- **截图**：[10-language-menu.png](screenshots/10-language-menu.png)、[11-english-dark.png](screenshots/11-english-dark.png)

### 4.12 主题模式

- **页面名称**：浅色 / 深色模式
- **页面 URL**：同上（全局状态）
- **页面主要区域**：整个界面，包括拓扑图与数据包表格。
- **核心 UI 组件**：顶栏浅色/深色切换按钮。
- **主要交互入口**：顶栏按钮；快捷键 `T`。
- **观察到的内容**：深色模式下背景、卡片、拓扑图配色均切换；浅色/深色选择写入 `localStorage`。
- **截图**：[09-dark-mode.png](screenshots/09-dark-mode.png)

### 4.13 视图模式（网络 / 时序 / 仅显示图 / 全屏）

- **页面名称**：视图控制
- **页面 URL**：同上（视图状态）
- **页面主要区域**：拓扑区域与底部面板。
- **核心 UI 组件**：
  - “网络 / 时序”标签
  - “隐藏协议列表（L）”
  - “仅显示图（D）”
  - “全屏（F）”
- **主要交互入口**：标签与顶栏视图按钮。
- **观察到的内容**：
  - “仅显示图”会隐藏协议概览与数据包流面板，仅保留拓扑图（侧栏仍可见）；按钮切换为“显示所有面板（D）”。
  - “全屏”按钮存在，但本次未执行（会改变浏览器全屏状态）。
- **截图**：[16-diagram-only.png](screenshots/16-diagram-only.png)

### 4.14 移动端布局（390 × 844）

- **页面名称**：移动端首页/协议视图
- **页面 URL**：同上（响应式状态）
- **页面主要区域**：顶栏、搜索、拓扑图、协议概览、播放控制。
- **核心 UI 组件**：精简顶栏（品牌、菜单、语言、主题）、搜索框、标签页、协议概览。
- **主要交互入口**：顶栏菜单按钮、搜索、标签切换、播放控制。
- **观察到的内容**：顶栏压缩；OSI 层指示器隐藏；侧边栏默认收起；页面底部出现横向滚动条，内容宽度超出 390px 视口。未进一步测试其他断点。
- **截图**：[17-mobile-390.png](screenshots/17-mobile-390.png)

## 5. 与 PacketLens 项目相关的观察（仅事实）

- 参考站已覆盖项目第一期关注的多种协议：HTTP、DNS、TCP、TLS/SSL、QUIC（HTTP/3）、HTTPS。
- 在参考站的 39 个协议条目中，**未发现独立的 HTTP/2 条目**；HTTP 概览文本提到 HTTP/1.1，QUIC 条目描述为“基于 UDP 的 HTTP/3”。
- 参考站的课程入口形态为“协议列表 → 展开步骤 → 步骤详情”，并与时间轴/数据包流联动。
- 学习状态以“学习中”徽章呈现，持久化键为 `protocol-explorer:progress:v1`。
- 站点偏好（主题、视图、语言、焦点）均写入 `localStorage`，未观察到账号或服务端同步。

## 6. 未确认 / 无法确认项

以下内容本次未验证，文档中不作推断：

1. **时序图消息节点点击后的行为**：消息节点带指针样式，但自动点击被 SVG 画布拦截（`<svg class="seq-svg"> intercepts pointer events`），未能确认是否可打开数据包检查器。
2. **全屏模式**：未执行“全屏（F）”，未确认其具体布局与退出方式。
3. **数据包检查器协议层标签**：标签带指针样式，未验证点击后是否切换/展开对应层。
4. **39 个协议的全部详情页**：仅逐一打开了 HTTP、DNS、TLS/SSL、WireGuard，其余协议仅确认存在于列表与搜索索引中。
5. **移动端其他断点**：仅测试 390 × 844；平板/横屏等未测试。
6. **HTTP/2**：在 39 个条目中未发现独立条目；不排除以其他形式包含在 HTTP/HTTPS/QUIC 内容中。
7. **离线能力**：未测试断网后的行为。
8. **服务端接口**：本次操作范围内未观察到非静态请求，但未对全部交互路径做网络抓包。
9. **`protocol-explorer:focus`**：仅观察到该 localStorage 键，未确认对应功能。

## 7. 截图索引

| 文件 | 内容 | 截图方式 |
|---|---|---|
| [01-home-full.png](screenshots/01-home-full.png) | 首页（HTTP，中文，浅色） | 整页 |
| [02-sidebar-protocols.png](screenshots/02-sidebar-protocols.png) | 协议列表侧栏 | 视口 |
| [03-protocol-dns.png](screenshots/03-protocol-dns.png) | DNS 协议详情 | 整页 |
| [04-dns-sequence-view.png](screenshots/04-dns-sequence-view.png) | DNS 时序视图 | 整页 |
| [05-packet-inspector.png](screenshots/05-packet-inspector.png) | 数据包检查器（DNS 第 1 包） | 整页 |
| [06-search-dialog.png](screenshots/06-search-dialog.png) | 搜索对话框 | 视口 |
| [07-search-results-tls.png](screenshots/07-search-results-tls.png) | 搜索 `tls` 的结果 | 视口 |
| [08-keyboard-shortcuts.png](screenshots/08-keyboard-shortcuts.png) | 键盘快捷键对话框 | 视口 |
| [09-dark-mode.png](screenshots/09-dark-mode.png) | 深色模式（DNS） | 整页 |
| [10-language-menu.png](screenshots/10-language-menu.png) | 语言菜单（22 种） | 视口 |
| [11-english-dark.png](screenshots/11-english-dark.png) | 英文界面（深色） | 整页 |
| [12-security-category.png](screenshots/12-security-category.png) | 安全分类筛选 | 视口 |
| [13-tls-ssl-view.png](screenshots/13-tls-ssl-view.png) | TLS/SSL 协议详情（英文，深色） | 整页 |
| [14-step-selected.png](screenshots/14-step-selected.png) | 步骤详情（TLS 第 1 步） | 视口 |
| [15-animation-playing.png](screenshots/15-animation-playing.png) | 数据包动画播放中 | 视口 |
| [16-diagram-only.png](screenshots/16-diagram-only.png) | 仅显示图模式 | 视口 |
| [17-mobile-390.png](screenshots/17-mobile-390.png) | 390px 移动端布局 | 视口 |
| [18-wireguard-after-select.png](screenshots/18-wireguard-after-select.png) | WireGuard 协议详情（抽样） | 视口 |

> 视觉与交互分析阶段的补充截图（19–25，含搜索直达步骤、播放联动、速度菜单、组件细节）见 [03-visual-design-and-interaction.md](03-visual-design-and-interaction.md#7-证据截图)。

## 8. 约束遵守说明

- 全程只读：未提交表单、未注册/登录、未修改目标站点数据。
- 未修改本项目业务代码；仅新增 `docs/research/` 下的文档与截图。
- 未安装新依赖。
- 未复制目标站源代码；文档只记录界面结构、可见文案与交互观察。
