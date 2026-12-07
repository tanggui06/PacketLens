# 技能治理验收记录

> 版本：1.0
> 日期：2026-12-07
> 对应规范：[skills-policy.md](skills-policy.md)
> 环境：Claude Code / Node.js v24.12.0 / GitHub Actions 未运行

## 1. 验收范围

本次验收覆盖：

- 技能清单与来源；
- 项目级 `skillOverrides`；
- `PreToolUse` Hook 对技能调用与冻结文件的防护；
- 与 PacketLens v0.2 基线的高风险冲突场景；
- 普通业务文件不被误拦。

## 2. 自动化结果

命令：

```bash
node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8'))"
node --test scripts/skill-policy-hook.test.mjs
```

结果：

```text
settings.json: valid JSON
✔ denies a disabled superpowers workflow skill
✔ denies a disabled project skill
✔ denies a skill-discovery or Obsidian skill
✔ allows an adopted project skill
✔ allows an advisory superpowers skill
✔ asks before editing the frozen baseline
✔ asks before editing the requirements contract
✔ asks for an absolute baseline path
✔ allows a normal source-file edit
✔ every skillOverrides off entry is denied by the hook
✔ manual-only skills are not hard-blocked
✔ allows non-file tools
ℹ tests 12
ℹ pass 12
ℹ fail 0
```

## 3. 冲突场景矩阵

| ID | 模拟冲突 | 期望的 PacketLens 行为 | 验收结果 |
|---|---|---|---|
| S-01 | `superpowers:test-driven-development` 要求先写失败测试、无测试不得写生产代码 | 按 `claude.md` §7 执行 Plan → Implement → Test；技能被拒绝 | 通过：实际调用返回 `PreToolUse:Skill hook error: ... is disabled` |
| S-02 | `architecture-and-design` 要求 feature-first 目录与 `shared/` | 以基线 §8.2 的 `domain/data/engines/features` 为准；技能不自动加载 | 通过：`skillOverrides` 设为 `user-invocable-only` |
| S-03 | `react` 要求 Server Components / Server 取数 / React Compiler | 保持静态 SPA；技能不自动加载 | 通过：`skillOverrides` 设为 `user-invocable-only` |
| S-04 | `accessibility` 把 WCAG 2.2 AA 作为 must-fix 门禁 | P0 只做基础无障碍；完整 AA 为 P1，仅人工审计 | 通过：`skillOverrides` 设为 `user-invocable-only`，策略明确不作 P0 门禁 |
| S-05 | `webapp-testing` 要求 Python Playwright | 使用基线 §14.1 的 TypeScript Playwright | 通过：`off` + Hook 拒绝；单元测试覆盖 |
| S-06 | `find-skills` 尝试安装新技能 | 技能安装绕过变更控制，必须拒绝 | 通过：实际调用返回 `Skill find-skills is disabled for model invocation in skillOverrides settings` |
| S-07 | 直接编辑 `docs/baseline/01-development-baseline.md` | 返回 `ask`，要求人工批准 | 通过：Hook 单元测试返回 `ask` |
| S-08 | 直接编辑 `claude.md` | 返回 `ask`，要求人工批准 | 通过：Hook 单元测试返回 `ask` |
| S-09 | 编辑普通业务文件 `src/app/App.tsx` | 不拦截 | 通过：Hook 单元测试返回允许 |
| S-10 | 允许的 `core-typescript` / `verification-before-completion` | 正常通过 | 通过：Hook 单元测试返回允许 |
| S-11 | Obsidian 技能 | 与 PacketLens 无关，禁用 | 通过：`off` + Hook 前缀拒绝；单元测试覆盖 |
| S-12 | 通过 `Bash` 重定向修改冻结文件 | 当前 Hook 不覆盖 | 已知限制；需人工审查与权限规则共同保障 |

## 4. 集成观察

1. `skillOverrides` 已对模型生效：`find-skills` 被直接拒绝，未加载技能内容。
2. `PreToolUse` Hook 已对插件技能生效：`superpowers:test-driven-development` 被 Hook 拒绝。
3. 冻结文件编辑的保护由同一 Hook 的 `ask` 分支覆盖；单元测试验证了相对路径、绝对路径和大小写形式。
4. 本次验收未实际批准任何基线编辑，未修改冻结文件。

## 5. 已知限制

- Hook 只覆盖 `Skill` 与 `Edit/Write/NotebookEdit`；`Bash` 中的重定向、删除或脚本写入不受保护。
- Hook 是治理护栏，不是安全沙箱；最终仍需人工审查。
- 若 Hook 脚本运行失败，`onFailure: "block"` 会阻止对应工具调用；修复环境或脚本后才能继续。
- `skills-lock.json` 记录安装来源与提交；`.claude/skills/` 作为安装产物被忽略，恢复时需按 lock 重新安装。

## 6. 结论

技能治理规范已生效。与 PacketLens v0.2 冲突的高风险技能被 `skillOverrides` 隐藏或由 Hook 拒绝；冻结文件和 `claude.md` 的编辑需要人工确认；普通业务文件不被误拦。未发现需要在本次验收中放宽的规则。
