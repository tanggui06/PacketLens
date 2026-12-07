# PacketLens 测试记录

> 当前阶段：C1 DNS 纵向切片
> 日期：2026-12-07
> 环境：Node.js 24.12.0 / npm / Chrome（Playwright `channel: "chrome"`）

## 1. 自动化结果

| 命令 | 结果 |
|---|---|
| `npm run typecheck` | 通过 |
| `npm run lint` | 通过 |
| `npm run test` | 7 个测试文件，21 个测试通过 |
| `npm run validate:data` | 1 个协议、172 个 zh key、172 个 en key；结构、golden fixtures、校验和通过 |
| `npm run test:e2e` | 1 条 DNS E2E 通过（Chrome） |
| `npm run build` | 通过；JS gzip 139.94 KB |
| `npm run format:check` | 通过 |

## 2. C1 覆盖

- DNS `www.example.com` A 记录递归解析，5 个步骤、8 个数据包。
- 75 字节查询包：Ethernet 14 + IPv4 20 + UDP 8 + DNS 33。
- 3 个 golden fixtures：
  - 查询包：长度、层长度、IPv4/UDP 长度、QNAME/QTYPE/QCLASS、校验和；
  - 根/TLD 引荐：`com.` NS、glue 地址、校验和；
  - 权威回答：A 203.0.113.10、TTL 300、校验和。
- 播放、暂停、上一包/下一包、单步、重播、重置、速度。
- 数据包表格、拓扑、时序、检查器、封装条共享同一时间轴。
- 进度：步骤详情打开记 seen；跳过不记中间步骤；最后步骤恢复；重置。
- zh/en key parity；hex 与字段高亮。

## 3. E2E 场景

`tests/e2e/dns.spec.ts`：

1. 打开 `/protocol/dns`，确认标题、5 个步骤、初始无数据包。
2. 播放到 100 ms，确认 8 个数据包出现。
3. 跳转到第 3 步（22 ms），确认 3 个可见数据包。
4. 点击当前数据包行，打开检查器，切换到 DNS 层，点击字段，确认字段详情。
5. 刷新页面，确认恢复到第 3 步和 22 ms。

## 4. 已知限制

- C1 E2E 只跑本机 Chrome；Chromium/Firefox/WebKit 矩阵属于 C5。
- 未做离线、360/390/768/1280 响应式、完整 WCAG 审计、性能实测。
- 完整 `validate:data` 的 6 协议覆盖要等 C2。
- 视觉令牌仍为基线 §11.3 的临时值，A-06 在 C1 评审后定稿。
