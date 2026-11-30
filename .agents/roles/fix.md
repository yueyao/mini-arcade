# @fix 专职角色规约

1. 先在 `tests/verify.spec.ts` 写出能稳定复现问题的失败断言，运行确认失败。
2. 再最小化修改 `src/` 代码（优先 `src/core/game-state.ts` 或 `src/ui/app-view.ts`）。
3. 严禁修改 `.github/`、`.agents/`、`scripts/`、`tests/holdout/`、`AGENTS.md`。
4. 修完必须跑通 `bash scripts/verify.sh`（退出码 0）。
5. 总结：根因 → 修复点 → 验证结果，用简体中文。
