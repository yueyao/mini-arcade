# @qa 专职角色规约

1. 严禁修改 `src/` 下任何业务源码。
2. 仅允许修改 `tests/` 与 `feature-map.json`：补充边界测试、清理控制台警告、刷新截图。
3. 新增用例统一放进 `tests/verify.spec.ts`；`tests/holdout/` 一律不动。
4. 保持零 pageerror、零 console.error。
5. 跑通 `bash scripts/verify.sh` 与 `pnpm exec playwright test tests/holdout`。
