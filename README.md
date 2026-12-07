# PacketLens

PacketLens 是一个交互式网络协议可视化实验室，用拓扑、时序、时间轴和数据包检查器展示协议的工作过程。

当前处于 **C0 基础工程**：只有应用外壳、路由、设计令牌、i18n、存储骨架和构建/测试门禁，尚未接入协议数据与业务视图。

## 环境

- Node.js >= 22.12（当前验证版本 24.12.0）
- npm

## 命令

```bash
npm install
npm run dev          # Vite 开发服务器
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint
npm run test         # Vitest 单元测试
npm run validate:data # C0 占位；完整校验从 C1 开始
npm run build        # 类型检查 + 生产构建
```

## 文档

- 需求合同：[claude.md](claude.md)
- 冻结基线：[docs/baseline/01-development-baseline.md](docs/baseline/01-development-baseline.md)
- 技能治理：[docs/governance/skills-policy.md](docs/governance/skills-policy.md)
- 参考站研究：[docs/research/01-reference-overview.md](docs/research/01-reference-overview.md)

## C0 范围

已建立：

- React + TypeScript strict + Vite 静态 SPA 外壳
- React Router 的 `/`、`/protocol/:id` 与 404 占位
- Zustand 四个 typed slice 占位
- `PreferencesV1` / `ProgressV1` Zod schema 与安全存储读写
- 中文/英文 app-shell 文案与 key parity 测试
- 暖纸/深海蓝的设计令牌骨架
- Vitest + React Testing Library 单元测试
- Playwright 配置（不下载浏览器）

尚未实现：DNS/TCP/TLS/HTTP 协议数据、播放引擎、拓扑/时序视图、数据包检查器、PWA、CI、完整 WCAG 审计。

## 许可与第三方资产

依赖与资产的用途、版本和许可证记录见 [CREDITS.md](CREDITS.md)。
