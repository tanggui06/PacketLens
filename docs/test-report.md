# PacketLens 测试记录

> 当前阶段：C1.5 视觉原型与布局骨架
> 日期：2026-12-07
> 环境：Node.js 24.12.0 / npm / Chrome（Playwright `channel: "chrome"`）

## 1. 自动化结果

| 命令 | 结果 |
|---|---|
| `npm run typecheck` | 通过 |
| `npm run lint` | 通过 |
| `npm run test` | 10 个测试文件，35 个测试通过 |
| `npm run validate:data` | 1 个协议、181 个 zh key、181 个 en key；结构、golden fixtures、校验和通过 |
| `npm run test:e2e` | 5 条通过：DNS 闭环 + 1280/768/390/360 布局（Chrome） |
| `npm run build` | 通过；JS gzip 142.81 KB |
| `npm run format:check` | 通过 |

## 2. C1.5 覆盖

- 三列工作台：左栏通高目录 + 步骤；中上网络/时序画布；右侧概览/步骤详情/检查器；底部跨中+右控制台。
- 断点：1280 三列、768 两列、390/360 单列；无页面级横向滚动。
- DNS 流程按参考站调整：
  - 节点：client、router、internet、resolver、root、tld、authoritative。
  - 地址：192.168.1.10 / 192.168.1.1 / 8.8.8.8 / 198.41.0.4 / 192.5.6.30 / 198.51.100.53。
  - 包路由写入 `routeNodeIds`，经过路由器与互联网云。
- 链路双向箭头；wired / wireless / logical 线型。
- 数据到达目标节点时图标跳动；`prefers-reduced-motion` 下关闭。
- 节点圆圈移除；设备使用用户素材：client SVG，其余透明 WebP。
- 检查器在 340px 右栏内单列展示。
- 进度、播放、表格、时序、检查器与 DNS golden fixtures 保持通过。

## 3. E2E 场景

`tests/e2e/dns.spec.ts`：

1. 打开 `/protocol/dns`，确认标题、5 个步骤、初始无数据包。
2. 播放到 100 ms，确认 8 个数据包出现。
3. 跳转到第 3 步（22 ms），确认 3 个可见数据包。
4. 点击当前数据包行，打开检查器，切换到 DNS 层，点击字段，确认字段详情。
5. 刷新页面，确认恢复到第 3 步和 22 ms。

`tests/e2e/layout.spec.ts`：

- 1280/768/390/360 下断言 `scrollWidth <= clientWidth`。
- 1280 断言目录 280–320、右栏 320–360、底部 220–260，且底部跨中+右。
- 切换时序、打开检查器后再次断言无页面横向滚动。

## 4. 已知限制

- E2E 只跑本机 Chrome；Chromium/Firefox/WebKit 矩阵属于 C5。
- 深色主题切换尚未接入；素材自带的浅色投影在深色预览中偏亮，C3 处理。
- 390px 拓扑为整体缩放，标签偏小；C3 做移动端重排。
- 完整 WCAG、性能实测、离线与 6 协议覆盖仍待后续阶段。
- 设备素材来自用户提供的参考图，来源与授权记录见 `CREDITS.md`。
