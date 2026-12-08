# P0 验收矩阵（C5）

> 日期：2026-12-08  
> 依据：`docs/baseline/01-development-baseline.md` §14.2  
> 说明：本表只记录当前证据与结论；项目负责人已于 2026-12-08 确认全部 P0 结论并签字。

| ID | 能力 | 自动化 / 证据 | 结论 |
|---|---|---|---|
| P0-01 | 6 协议可播放 | `dns/tcp/tls/http1/http2/http3.spec.ts`；C2 RFC 复核记录 | 通过 |
| P0-02 | 目录/概览/步骤 | `catalog.test.tsx`、`workspace.test.tsx`、六协议 E2E；C3/C4 截图 | 通过 |
| P0-03 | 网络拓扑 | `topology.test.tsx`；六协议 E2E；拓扑截图 | 通过 |
| P0-04 | 时序图 | `sequence.test.tsx`；`layout.spec.ts`、`deeplink.spec.ts` | 通过 |
| P0-05 | 播放控制 | `playback.test.ts`、`selectors.test.ts`；E2E 播放/暂停/单步 | 通过 |
| P0-06 | 步骤跳转 | 六协议 E2E；`progress.spec.ts`；深链接 | 通过 |
| P0-07 | 数据包表格 | 六协议 E2E；`workspace.test.tsx`；布局截图 | 通过 |
| P0-08 | 检查器 | 六协议 E2E；`workspace.test.tsx`、`mobile-workspace.test.tsx` | 通过 |
| P0-09 | 层/字段/封装 | `validate:data`、golden fixtures；字段检查器 E2E | 通过 |
| P0-10 | Hex | `hex.test.ts`（行、偏移、字段高亮、ASCII） | 通过 |
| P0-11 | zh/en | `i18n.test.ts`；`preferences.spec.ts`；559×2 key 校验 | 通过 |
| P0-12 | 主题 | `preferences.spec.ts`；`contrast.test.ts`；明暗截图 | 通过 |
| P0-13 | 响应式 | `layout.spec.ts` 1920/1280/768/390/360；移动端抽屉/全屏检查器 | 通过 |
| P0-14 | 进度 | `progress.test.ts`、`storage.test.ts`；`progress.spec.ts`；刷新/重置 | 通过 |
| P0-15 | 离线 | `tests/offline/offline.spec.ts`；PWA 预缓存 47 项 | 通过 |
| P0-16 | 准确性 | 六协议 golden fixtures；RFC 人工复核签字 | 通过 |
| P0-17 | 质量门禁 | typecheck/lint/test/validate/build/format/E2E/offline 全绿；`CREDITS.md` | 通过 |
| P0-18 | 可访问性最小基线 | `a11y.spec.ts`（axe serious/critical）、快捷键 E2E、焦点陷阱、`aria-live` 当前步骤/数据包 | 通过（WCAG AA 全量属 P1） |
| P0-19 | 基础减少动效 | `reduced-motion.spec.ts`；CSS `prefers-reduced-motion` | 通过 |
| P0-20 | 性能测量 | `docs/performance.md`；`scripts/measure-performance.mjs` | 通过（本地 headless 记录） |
| P0-21 | 目标浏览器冒烟 | `tests/matrix`；Chrome / Edge / Firefox / WebKit 4 条自动化通过；iOS Safari 真机手工冒烟通过 | 通过 |

## 备注

- iOS Safari 与真实移动设备的手工冒烟已于 2026-12-08 由项目负责人执行并通过。
- 浏览器矩阵的自动化结果以 `docs/test-report.md` 中的最终命令输出为准。
