# PacketLens 性能记录（C5）

> 日期：2026-12-08  
> 环境：Windows 11 / Node.js 24.12.0 / Chrome（Playwright `channel: "chrome"`，headless）  
> 方法：生产构建 + `vite preview`，1440×900，本地回环；脚本 `scripts/measure-performance.mjs`

## 构建体积

| 资源 | 大小 |
|---|---|
| 主 JS | 574.21 KB minified / **170.36 KB gzip** |
| PWA workbox-window | 约 2.2 KB gzip |
| CSS | 31.82 KB / 6.59 KB gzip |
| PWA 预缓存 | 47 项 / 1090 KiB |

首屏 JS 传输约 **171.6 KB gzip**，低于 NFR-10 的 250 KB 目标。

Vite 对 >500 KB minified 的 chunk 给出提示；这是未压缩体积的告警，不代表 gzip 目标失败。路由/协议数据拆包作为后续优化项，不阻塞 C5 验收。

## 本地测量

| 指标 | 结果 |
|---|---|
| LCP | 316–376 ms |
| CLS | 0 |
| DOMContentLoaded | 约 89 ms |
| Load | 约 90 ms |
| Long tasks | 无 |
| 初始资源传输 | 约 238 KB |
| 播放动画 FPS | 53–58（headless Chrome） |

说明：

- LCP、CLS、长任务通过 `PerformanceObserver` 在页面内采集。
- FPS 在 TCP 0.5× 播放期间用 `requestAnimationFrame` 采样 500 ms。
- headless Chrome 的 rAF 上限通常低于有头浏览器，53–58 fps 用于回归参考；人工有头浏览器检查仍建议在目标设备执行。
- 本地回环没有网络延迟，LCP 不能代表线上网络环境。

## 复现

```bash
npm run build
node scripts/measure-performance.mjs
```
