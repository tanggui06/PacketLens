# PacketLens 性能记录（C5）

> 日期：2026-12-08  
> 环境：Windows 11 / Node.js 24.12.0 / Chrome（Playwright `channel: "chrome"`，headless）  
> 方法：生产构建 + `vite preview`，1440×900，本地回环；脚本 `scripts/measure-performance.mjs`

## 构建体积

| 资源 | 大小 |
|---|---|
| 入口 JS | 472.40 KB minified / **146.74 KB gzip** |
| 协议路由 chunk | 约 47 KB / 14.2 KB gzip |
| 协议数据 registry chunk | 60.40 KB / 12.40 KB gzip |
| 命令面板 chunk（按需） | 5.00 KB / 2.10 KB gzip |
| PWA workbox-window | 约 2.1 KB gzip |
| CSS | 入口 8.15 KB + 协议 25.62 KB；合计约 8.6 KB gzip |
| PWA 预缓存 | 57 项 / 约 1117 KiB |

`/protocol/dns` 首屏 JS 传输约 **172.98 KB gzip**，低于 NFR-10 的 250 KB 目标。入口 chunk 472.40 KB minified，已无 Vite 500 KB 告警；协议数据、协议路由与命令面板均按需加载，全部被 Workbox 预缓存。

## 本地测量

| 指标 | 结果 |
|---|---|
| LCP | 约 592 ms |
| CLS | 0 |
| DOMContentLoaded | 约 78 ms |
| Load | 约 78 ms |
| Long tasks | 无 |
| 初始资源传输 | 约 240 KB |
| 播放动画 FPS | 约 57（headless Chrome） |

拓扑动画改为方向性连线路径后，首屏体积与 LCP 均在目标范围内；动画本身由 rAF + 纯函数几何计算驱动，没有引入动画依赖。本地回环数据仅作回归参考。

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
