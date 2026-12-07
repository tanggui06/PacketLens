# PacketLens

PacketLens 是一个交互式网络协议可视化实验室，用拓扑、时序、时间轴和数据包检查器展示协议的工作过程。

当前处于 **C1 DNS 纵向切片**：DNS 的数据、播放、数据包表格、拓扑、时序、检查器和本地进度已经贯通；TCP/TLS/HTTP 仍待 C2。

## 环境

- Node.js >= 22.12（当前验证版本 24.12.0）
- npm
- Chrome（C1 E2E 使用本机 Chrome `channel: "chrome"`；完整浏览器矩阵在 C5）

## 命令

```bash
npm install
npm run dev           # Vite 开发服务器
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint
npm run test          # Vitest 单元/组件测试
npm run validate:data # DNS 数据、golden fixtures 与 i18n key 校验
npm run test:e2e      # Playwright DNS 闭环（使用本机 Chrome）
npm run build         # 类型检查 + 生产构建
```

## 文档

- 需求合同：[claude.md](claude.md)
- 冻结基线：[docs/baseline/01-development-baseline.md](docs/baseline/01-development-baseline.md)
- 技能治理：[docs/governance/skills-policy.md](docs/governance/skills-policy.md)
- 参考站研究：[docs/research/01-reference-overview.md](docs/research/01-reference-overview.md)

## C1 范围

已建立：

- DNS `www.example.com` A 记录递归解析：客户端 → 解析器 → 根 → TLD → 权威 → 返回
- 5 个步骤、8 个数据包，75 字节查询包与 3 个 golden fixtures
- 单一时间轴驱动的播放、暂停、上一包/下一包、单步、重播、重置、速度
- 数据包表格、网络拓扑、时序图、协议层/字段/hex 检查器、封装条
- `seen` 进度语义、最后步骤恢复、完成判定与重置
- 中英文 DNS 文案、172 个 key 的 parity 校验
- 单元/组件测试 21 个，Playwright DNS E2E 1 条

尚未实现：TCP/TLS/HTTP/1.1/HTTP/2/HTTP/3、PWA/离线、完整响应式、完整 WCAG 审计、CI、PCAP 导入。

## 许可与第三方资产

依赖与资产的用途、版本和许可证记录见 [CREDITS.md](CREDITS.md)。
