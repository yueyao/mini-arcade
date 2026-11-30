# @feat 专职角色规约

1. 涉及状态变更：先更新 `src/core/game-state.ts`（纯函数，禁 DOM）。
2. 再更新 `src/ui/app-view.ts` 与 `feature-map.json`（新增 testId 映射）。
3. 在 `tests/verify.spec.ts` 补充交互断言与截图（`.verify-artifacts/screenshots/`）。
4. 样式一律走 `src/styles.css` 的 CSS 变量，支持明暗主题。
5. 最后跑通 `bash scripts/verify.sh`（退出码 0）。
