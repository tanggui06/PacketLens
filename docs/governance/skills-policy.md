# PacketLens 技能治理规范

> 版本：1.1
> 日期：2026-12-07
> 状态：生效
> 上位约束：[claude.md](../../claude.md)
> 配套记录：[技能审计与冲突验证](skills-verification.md)

## 1. 目的与范围

本规范规定 PacketLens 项目中 Claude Code 技能（Skills）的分类、使用边界、权限、冲突处理和版本管理方式。

适用范围：

- 项目本地安装的 `.claude/skills/`；
- 项目启用的插件技能（当前为 Superpowers）；
- 用户级但在本项目会话中可见的技能（当前为 `find-skills`、Obsidian 插件）；
- 可能在会话中出现的运行环境内置技能（仅对明确列出的项目相关内置技能设限）；
- 由技能触发的脚本、Hook、外部 CLI 和安装行为。

本规范不改变 PacketLens 的需求、技术栈、数据模型或验收标准。技能只能辅助执行，不能成为第二套需求来源。

## 2. 效力顺序与冲突处理

### 2.1 效力顺序

1. [claude.md](../../claude.md)：需求合同。
2. 用户在当前项目中明确确认的决策。
3. [开发基线 v0.2](../baseline/01-development-baseline.md)。
4. [一致性审计](../baseline/00-consistency-audit.md)。
5. `docs/research/01-04`：参考站证据与设计输入，不构成需求。
6. 技能说明（`SKILL.md`、插件、用户级技能）：执行建议。

技能说明即使使用“MUST”“ALWAYS”“不得跳过”等措辞，也不高于 `claude.md`。发生冲突时：

1. 以高效力来源为准；
2. 跳过冲突的技能步骤；
3. 在任务记录中写明 `Skill deviation: <技能名> — <被跳过的规则> — <依据>`；
4. 若冲突涉及需求、P0/P1/P2、数据模型、技术栈、目录边界或验收标准，停止实现并按 `claude.md` §7.1 请求人工确认。

### 2.2 禁止由技能驱动的行为

无论技能如何表述，均不得由技能自行决定或执行：

- 新增、替换或升级关键依赖；
- 改变 React + TypeScript + Vite 技术栈或静态 SPA 形态；
- 引入后端、SSR、CMS、运行时 API 或账号体系；
- 改变 `docs/baseline/` 中的冻结内容；
- 改变 P0/P1/P2 或验收标准；
- 扩大首期范围（39 协议、22 语言、完整 WCAG 审计等）；
- 自动 `push`、自动合并、改写远程历史；
- 自动安装系统包、全局 npm 包或浏览器；
- 读取密钥、凭据或会话记录；
- 用子代理审查替代人工审查。

## 3. 技能分类与处置

| 类别 | 技能 | 处置 | 理由 |
|---|---|---|---|
| 项目基线技能 | `core-typescript` | 自动加载 | TypeScript strict 与类型安全，和基线一致 |
| 项目基线技能 | `test-quality` | 自动加载 | 测试可验证性；测试先行仅作建议，不覆盖 §7 顺序 |
| 手动咨询 | `accessibility` | `user-invocable-only` | P0 只要求基础无障碍；完整 WCAG 2.2 AA 属 P1，仅人工审计使用 |
| 手动咨询 | `architecture-and-design` | `user-invocable-only` | feature-first/目录建议与基线 §8.2 冲突，只能人工选择性参考 |
| 手动咨询 | `react` | `user-invocable-only` | Server Components/React Compiler 假设不适用于静态 SPA |
| 手动咨询 | `frontend-design` | `user-invocable-only` | 审美建议可能偏离基线 §11.2 的暖纸 + 深海蓝方向 |
| 允许辅助 | `superpowers:verification-before-completion` | 自动加载 | 与“测试通过才可完成”一致 |
| 允许辅助 | `superpowers:systematic-debugging` | 自动加载 | 先定位根因，与可验证性一致 |
| 允许辅助 | `superpowers:receiving-code-review` | 自动加载 | 要求核验后再接受审查意见 |
| 允许辅助 | `superpowers:requesting-code-review` | 自动加载 | 仅作补充，不替代人工审查 |
| 允许辅助 | `superpowers:finishing-a-development-branch` | 自动加载 | 合并/推送必须由用户明确选择 |
| 允许辅助 | `superpowers:dispatching-parallel-agents` | 自动加载 | 仅用于独立任务，不得绕过人工审查 |
| 允许辅助 | `superpowers:using-superpowers` | 自动加载 | 其“必须调用技能”规则受 §2.1 约束 |
| 禁用 | `webapp-testing` | `off` + Hook 拒绝 | 使用 Python Playwright，偏离基线 TypeScript Playwright |
| 禁用 | `find-skills` | `off` + Hook 拒绝 | 可安装新技能，绕过变更控制 |
| 禁用 | `obsidian:*`（7 个） | `off` + Hook 拒绝 | 与 PacketLens 无关，且依赖 Obsidian/Obsidian CLI |
| 禁用 | `superpowers:brainstorming` | `off` + Hook 拒绝 | 硬门禁会重复已冻结的设计阶段，并写入并行规格目录 |
| 禁用 | `superpowers:test-driven-development` | `off` + Hook 拒绝 | 强制测试先行，与 `claude.md` §7 的 Implement → Test 顺序冲突 |
| 禁用 | `superpowers:writing-plans` | `off` + Hook 拒绝 | 强制 TDD/frequent commits，并使用 `docs/superpowers/plans/` |
| 禁用 | `superpowers:executing-plans` | `off` + Hook 拒绝 | 任务是“不停顿执行”，与人工审查和变更确认冲突 |
| 禁用 | `superpowers:subagent-driven-development` | `off` + Hook 拒绝 | 要求自行裁决冲突并连续执行，可能绕过 §7.1 |
| 禁用 | `superpowers:using-git-worktrees` | `off` + Hook 拒绝 | 会自动运行 `npm install`/`pip install`，超出依赖审批边界 |
| 禁用 | `superpowers:writing-skills` | `off` + Hook 拒绝 | 本项目不维护技能，避免技能 sprawl |
| 禁用 | `superpowers:diagnosing-superpowers` | `off` + Hook 拒绝 | 读取会话记录并可能访问外部 issue，超出本项目需要 |

### 3.1 内置/系统技能

运行环境自带技能不纳入项目安装清单，但下列与治理边界直接相关的技能需要显式处置：

| 内置技能 | 处置 | 理由 |
|---|---|---|
| `skill-creator` | `off` | 本项目不维护技能，与禁用 `writing-skills` 的理由一致 |
| `plugin-authoring` | `off` | 本项目不维护插件 |
| `fewer-permission-prompts` | `off` | 会读取权限/会话历史，超出本项目需要 |
| `update-config` | `user-invocable-only` | 可修改 `.claude/settings.json`，只能由人工显式调用 |

其他内置技能（如 `dataviz`、`code-review`、`simplify`、`run`、`init`、`security-review`）保留为运行环境能力，但仍受 §2.2 与 §4 约束；它们不能改变 PacketLens 的需求、技术栈或基线。

## 4. 权限边界

技能继承当前会话的工具权限，不获得额外权限。允许与禁止如下：

| 行为 | 规则 |
|---|---|
| 读取项目文件、基线、研究文档 | 允许 |
| 运行类型检查、lint、单测、E2E、数据校验 | 允许，按 `claude.md` §6.2 |
| 修改业务代码 | 允许，但必须先 Plan，并遵守基线目录与数据模型 |
| 修改 `claude.md`、`docs/baseline/`、`docs/governance/` | 必须人工批准；Hook 会返回 `ask` |
| 修改 `.claude/settings.json`、Hook 脚本、`skills-lock.json` | 必须人工批准；Hook 会返回 `ask` |
| 新增依赖、全局安装、下载浏览器 | 必须人工批准；禁止技能自动执行 |
| `git push`、合并、改写远程 | 必须明确授权；禁止技能自动执行 |
| 读取密钥、凭据、会话记录 | 禁止 |
| 以子代理审查替代人工审查 | 禁止 |

## 5. Git 与安装策略

### 5.1 纳入 Git

- `skills-lock.json`：安装来源、提交、哈希的锁定记录。
- `.claude/settings.json`：技能启用/禁用、Hook、项目级治理。
- `scripts/skill-policy-hook.mjs` 与测试。
- `docs/governance/` 下的本规范、验证记录、阶段 0 收尾记录与 `plugin-lock.json`。
- `.gitignore`：本地安装产物与会话文件的忽略规则。

### 5.2 忽略

- `.claude/skills/`：第三方安装产物，按 `skills-lock.json` 恢复，不重复入库。
- `.claude/settings.local.json`：个人/本机插件启用状态。
- `.playwright-mcp/`：临时浏览器探索产物。
- `.superpowers/`：Superpowers 工作区与会话文件。

`skills-lock.json` 保留安装记录（包括当前禁用的 `webapp-testing`）；是否启用由 `.claude/settings.json` 决定，不以删除 lock 条目表示禁用。

`computedHash` 由技能安装器生成，本项目不重新实现该哈希算法，也不手改该字段。恢复技能时按 `source` 与 `commit` 重新安装；不启用自动更新。

`docs/governance/plugin-lock.json` 记录插件名称、版本、提交、启用范围与是否为项目依赖。Superpowers 是本机可选工具，不是项目依赖；Obsidian 在本项目禁用。

### 5.3 更新

- 项目技能升级必须同时更新 `skills-lock.json` 的 `source`、`commit`、`computedHash`，并经人工审查。
- 插件升级必须同步更新 `plugin-lock.json`，并经人工审查。
- 不启用技能自动更新；不在会话中自动安装新技能。
- 新技能进入项目前，必须记录来源、许可、脚本/外部依赖、权限需求和与基线的冲突评估。

## 6. Hook 防护

项目在 [`.claude/settings.json`](../../.claude/settings.json) 中配置两类 `PreToolUse` 防护：

1. **Skill 调用**：拒绝 §3 中标记为“禁用”的技能，包括裸名称与命名空间名称。
2. **Edit/Write/MultiEdit/NotebookEdit**：对受保护文件返回 `ask`，要求人工批准。

受保护路径：

- `claude.md`；
- `docs/baseline/` 下的全部文件；
- `docs/governance/` 下的全部文件；
- `.claude/settings.json`；
- `scripts/skill-policy-hook.mjs` 与其测试；
- `skills-lock.json`。

失败行为：

- Hook 脚本解析失败、空 stdin 或运行异常时采取失败关闭，不允许调用继续。
- `.claude/settings.json` 中设置 `onFailure: "block"`；`Skill` 与文件工具在 Hook 失败时都会被阻止。
- 若 Hook 脚本本身损坏，使用 Bash 修复脚本，或在 `/hooks` 中人工处理；不得把失败当成绕过治理的理由。

防护脚本：[`scripts/skill-policy-hook.mjs`](../../scripts/skill-policy-hook.mjs)。

限制：

- Hook 覆盖 `Skill`、`Edit`、`Write`、`MultiEdit`、`NotebookEdit`；不覆盖 `Bash` 中的重定向、删除或脚本写入。
- Hook 是治理护栏，不是安全沙箱；人工审查仍是最终关口。
- Hook 脚本本身可被修改；修改 Hook 或策略需要人工批准并补测试。

## 7. 变更控制

本规范的修改必须经过人工确认，并更新版本号与 [技能审计与冲突验证](skills-verification.md)。任何新增/删除技能、改变禁用列表或改变 Hook 行为，都属于治理变更，不得在实现任务中静默进行。

## 8. 验收

治理验收使用 [技能审计与冲突验证](skills-verification.md) 中的场景矩阵，至少覆盖：

- 禁用技能被 Hook 拒绝；
- 允许技能正常通过；
- 冻结基线编辑返回 `ask`；
- 普通业务文件编辑不被误拦；
- TDD、feature-first、RSC、Python Playwright 等冲突场景以 PacketLens 规则为准。

## 9. 签核

- 审核人：唐乾诚
- 日期：2026-12-07
- 范围：阶段 0 收尾与 C0 计划（技能治理规范 v1.0）
