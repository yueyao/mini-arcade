# mini-arcade

**Mini Arcade**：极简 HTML5 反应点击靶场，作为「飞书 × DeepSeek 云端自动化 PR 工程流水线（ai-gateway）」的标准接入项目。

- 技术栈：TypeScript + Vite + Playwright + ESLint 9 Flat Config（pnpm，Node 22+，ESM）
- 核心玩法：点击移动靶心 → 计分 / 连击 / 最高分；明暗主题切换；一键重置

## 快速开始

```bash
pnpm install
pnpm dev                       # 开发：http://localhost:5173
bash scripts/verify.sh         # 唯一黑盒验收入口（含真机浏览器自证）
pnpm exec playwright test tests/holdout   # 独立留出集
```

## 玩法与界面

| 元素 | data-testid |
| --- | --- |
| 标题栏 / 舞台 / 靶心 / 重置 | `app-header` / `game-stage` / `target-btn` / `reset-btn` |
| 得分 / 连击 / 最高分 | `score-value` / `combo-value` / `best-score-value` |

规则全部收敛在纯状态机 `src/core/game-state.ts`（core 层零 DOM、零 ui 依赖，由 ESLint 物理隔离规则强制）：

- `hitTarget`：得分 +1、连击 +1、刷新最高分，靶心按确定性步进移动到下一坐标（可测可复现）；
- `resetGame`：分数与连击归零，保留最高分与主题。

## 目录结构

```text
.github/workflows/ci-holdout.yml    GitHub 端只读独立裁判（绑定 main 分支保护）
.agents/roles/{fix,feat,qa}.md      三个专职角色规约
scripts/verify.sh                   统一黑盒验收入口（产出标准 report.json 与对比截图）
scripts/check-agent-diff.sh         宿主机防作弊静态 Diff 校验锁
src/core/game-state.ts              纯状态与规则层（★核心状态契约文件）
src/ui/app-view.ts                  视图渲染与事件绑定层
src/styles.css                      CSS 变量主题（light / dark）
tests/verify.spec.ts                Agent 可见的真机自证用例
tests/holdout/core-invariants.spec.ts  受保护留出测试集（Agent 严禁修改）
feature-map.json                    功能 → 文件 / testId 映射
```

## 验证协议（与云端网关的核心契约）

`bash scripts/verify.sh` 依次执行并逐项计时：

1. `pnpm exec tsc --noEmit`（TypeScript 零错误）
2. `pnpm exec eslint src tests --report-unused-disable-directives --max-warnings=0`（含架构隔离与防作弊规则）
3. `pnpm exec vite build`（生产构建）
4. `pnpm exec playwright test tests/verify.spec.ts`（真机浏览器：初始态 → 双击计分 → 重置 → 零 pageerror / 零 console.error，产出对比截图与 metrics.json）

全部通过后生成网关约定格式的 `.verify-artifacts/report.json`（`status` / `durationMs` / `checks` / `metrics` / `screenshots`），ai-gateway 的宿主机复核直接消费该文件渲染 PR 报告。

防作弊锁 `scripts/check-agent-diff.sh` 拦截：受保护路径修改（`.github/`、`.agents/`、`scripts/`、`tests/holdout/`、`AGENTS.md`）、依赖清单改动（`ALLOW_DEPS=1` 放行）、`eslint-disable` / `@ts-ignore` / `@ts-expect-error` / `*.skip` / `*.only` 等作弊标记，以及单次新增超过 350 行的大改动。

## 专职角色

- `@fix`：先在 `tests/verify.spec.ts` 写可复现的失败断言，再最小化修 `src/`；
- `@feat`：状态变更先改 `src/core/game-state.ts`，再改 ui 与 `feature-map.json`，补交互断言与截图；
- `@qa`：只动 `tests/` 与 `feature-map.json`，补边界、清警告、刷截图。

## 接入 ai-gateway

把本仓库加进网关的 `REPOS_MAP`：

```json
{ "mini-arcade": "yueyao/mini-arcade" }
```

随后在飞书话题里直接下发任务，例如：

```text
/repo mini-arcade @fix 点击重置后连击数没有归零
```

建议在 GitHub 上为 `main` 开启分支保护，要求 `verify-pr`（ci-holdout 工作流）通过后才可合并。
