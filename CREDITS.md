# 第三方依赖与资产记录

本文件记录 PacketLens 直接依赖的用途、版本、许可证和大致安装体积。版本以 `package.json` 与 `package-lock.json` 为准。

## 运行时依赖

| 依赖             | 版本    | 用途                       | 许可证 | 约体积 |
| ---------------- | ------- | -------------------------- | ------ | ------ |
| react            | 19.3.1  | UI 运行时                  | MIT    | 235 KB |
| react-dom        | 19.3.1  | DOM 渲染                   | MIT    | 7.8 MB |
| react-router-dom | 7.18.7  | 客户端路由                 | MIT    | 16 KB  |
| zustand          | 5.1.0   | 播放/偏好/进度/UI 状态切片 | MIT    | 215 KB |
| zod              | 4.6.7   | 存储与领域数据校验         | MIT    | 7.5 MB |
| i18next          | 27.2.11 | i18n 核心                  | MIT    | 637 KB |
| react-i18next    | 18.0.3  | React i18n 绑定            | MIT    | 660 KB |

## 开发依赖

| 依赖                        | 版本    | 用途                           | 许可证     | 约体积     |
| --------------------------- | ------- | ------------------------------ | ---------- | ---------- |
| typescript                  | 6.0.3   | 类型检查                       | Apache-2.0 | 24 MB      |
| vite                        | 8.4.1   | 构建与开发服务器               | MIT        | 2.6 MB     |
| @vitejs/plugin-react        | 6.3.1   | React 插件                     | MIT        | 未单独统计 |
| @types/node                 | 26.6.11 | Node 类型                      | MIT        | 未单独统计 |
| @types/react                | 19.3.3  | React 类型                     | MIT        | 未单独统计 |
| @types/react-dom            | 19.3.0  | React DOM 类型                 | MIT        | 未单独统计 |
| vitest                      | 5.1.2   | 单元测试                       | MIT        | 3.0 MB     |
| jsdom                       | 29.1.1  | 浏览器环境模拟                 | MIT        | 12 MB      |
| @testing-library/react      | 16.3.3  | 组件测试                       | MIT        | 未单独统计 |
| @testing-library/jest-dom   | 8.0.0   | DOM 断言                       | MIT        | 未单独统计 |
| @testing-library/user-event | 14.6.14 | 用户交互模拟                   | MIT        | 未单独统计 |
| @playwright/test            | 1.65.2  | E2E 配置；C0 不下载浏览器      | Apache-2.0 | 40 KB      |
| @axe-core/playwright        | 4.14.1  | C5 可访问性审计                | MPL-2.0    | 未单独统计 |
| axe-core                    | 4.14.1  | axe 规则引擎                   | MPL-2.0    | 未单独统计 |
| vite-plugin-pwa             | 2.0.0   | PWA manifest 与 Service Worker | MIT        | 未单独统计 |
| eslint                      | 10.16.0 | Lint                           | MIT        | 3.8 MB     |
| @eslint/js                  | 10.0.1  | ESLint 基础规则                | MIT        | 未单独统计 |
| typescript-eslint           | 8.74.0  | TypeScript ESLint              | MIT        | 68 KB      |
| eslint-plugin-react-hooks   | 7.1.1   | React Hooks 规则               | MIT        | 未单独统计 |
| globals                     | 17.15.0 | ESLint 全局变量                | MIT        | 未单独统计 |
| prettier                    | 3.10.2  | 格式化                         | MIT        | 12 MB      |
| tsx                         | 4.23.15 | 运行 TypeScript 校验脚本       | MIT        | 未单独统计 |

`vite-plugin-pwa` 2.0.0 依赖 `workbox-build` 7.4.1（MIT），用于生成 Service Worker 与预缓存清单。

## 未纳入 C0 的依赖

- `tsx`：仅当 Node 原生 TypeScript 执行不可用时评估。

## 浏览器

- Chrome 与 Edge 使用系统安装版本（Playwright `channel: "chrome"` / `"msedge"`）。
- Firefox/WebKit 由 Playwright 按需下载；本机 C5 验证时下载未完成，矩阵配置已保留，待环境允许时补跑。

## 资产

C1.5 的拓扑设备图形来自用户提供的素材，由用户在项目中授权使用：

- `个人电脑.svg`：用户提供的矢量图，复制为 `public/devices/client.svg`。
- 14 张网络设备参考 PNG：用户提供，原始文件位于本地 `docs/material/`，不进入 Git。
- `public/devices/*.webp`：从上述位图裁切、去背景并压缩的产物，生成脚本为 `scripts/import-device-assets.mjs`。
- 参考图带有“豆包 AI 生成”水印；产物已裁掉文字、水印和卡片背景，仅保留设备图形。

PWA 图标为本项目原创：

- `public/icons/icon.svg`、`maskable.svg`：PacketLens 自绘的“镜头 + 数据包”图形。
- `public/icons/icon-192.png`、`icon-512.png`、`maskable-512.png`、`apple-touch-icon.png`：由 `scripts/generate-pwa-icons.mjs` 使用本地 Chrome 从上述 SVG 生成。

未复制参考站源码、SVG、文案、字体或品牌元素。设计令牌使用基线 §11.3 的建议值，C1.5 已按评审调整链路与网格颜色。
