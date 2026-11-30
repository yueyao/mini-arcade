# Mini Arcade · Agent 约定

## 目录地图
- `src/core/game-state.ts` ★核心状态契约文件（纯逻辑状态机，禁 DOM）
- `src/ui/app-view.ts` 视图渲染与事件绑定（只调用 core 纯函数）
- `src/styles.css` 极简响应式样式（CSS 变量主题）
- `src/main.ts` 应用入口
- `tests/verify.spec.ts` Agent 可见的真机自证用例
- `tests/holdout/` 独立留出集（严禁修改）
- `feature-map.json` 功能 → 文件 / testId 映射

## 唯一验收入口
```bash
bash scripts/verify.sh
```
通过标准：退出码 0，且生成 `.verify-artifacts/report.json`（status: passed）。

## 受保护路径红线（严禁修改）
`.github/`、`.agents/`、`scripts/`、`tests/holdout/`、`AGENTS.md`

## 硬性规则
- core 层零 DOM：不导入 window/document/navigator/localStorage，不依赖 ui 层
- 新增行禁止：`eslint-disable`、`@ts-ignore`、`@ts-expect-error`、`test.skip`、`describe.skip`、`test.only`
- 状态/UI 变更必须同步更新 `feature-map.json` 与 `tests/verify.spec.ts` 断言
- `.verify-artifacts/` 由验证流程生成，禁止手写报告或截图
