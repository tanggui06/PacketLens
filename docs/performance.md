# PacketLens 性能记录（C5）

> 日期：2026-12-08  
> 环境：Windows 11 / Node.js 24.12.0 / Chrome（Playwright `channel: "chrome"`，headless）  
> 方法：生产构建 + `vite preview`，1440×900，本地回环；脚本 `scripts/measure-performance.mjs`

## 构建体积

| 资源 | 大小 |
|---|---|
| 入口 JS | 471.89 KB minified / **146.55 KB gzip** |
| 协议路由 chunk | 41.17 KB / 12.83 KB gzip |
| 协议数据 registry chunk | 61.66 KB / 12.72 KB gzip |
| 命令面板 chunk（按需） | 5.14 KB / 2.13 KB gzip |
| PWA workbox-window | 约 2.2 KB gzip |
| CSS | 入口 8.33 KB + 协议 23.58 KB；合计 6.75 KB gzip |
| PWA 预缓存 | 57 项 / 1107 KiB |

`/protocol/dns` 首屏 JS 传输约 **171.08 KB gzip**，低于 NFR-10 的 250 KB 目标，并低于拆包前 171.6 KB 的记录。入口 chunk 471.89 KB minified，已无 Vite 500 KB 告警；协议数据、协议路由与命令面板均按需加载，全部被 Workbox 预缓存。

## 本地测量

| 指标 | 结果 |
|---|---|
| LCP | 512–568 ms |
| CLS | 0 |
| DOMContentLoaded | 约 74 ms |
| Load | 约 74 ms |
| Long tasks | 无 |
| 初始资源传输 | 约 237 KB |
| 播放动画 FPS | 约 57（headless Chrome） |

路由懒加载增加了一次本地 chunk 请求，LCP 相对拆包前记录有所上升，但仍远低于 2.5 s 的常规阈值；CLS 与长任务未退化。

说明：

- LCP、CLS、长任务通过 `PerformanceObserver` 在页面内采集。
- FPS 在 TCP 0.5× 播放期间用 `requestAnimationFrame` 采样 500 ms。
- headless Chrome 的 rAF 上限通常低于有头浏览器，53–58 fps 用于回归参考；人工有头浏览器检查仍建议在目标设备执行。
- 本地回环没有网络延迟，LCP 不能代表线上网络环境。
- 首屏 JS 数值来自浏览器 Resource Timing 的实际传输字节，不是各 chunk gzip 体积之和。

## 复现

```bash
npm run build
node scripts/measure-performance.mjs
```
