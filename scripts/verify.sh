#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# 统一黑盒验收入口：TypeScript → ESLint → Vite 构建 → Playwright 真机自证。
# 全部通过后，把真实指标收敛成云端网关约定的 .verify-artifacts/report.json。
# 用法：bash scripts/verify.sh
# ---------------------------------------------------------------------------
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

ARTIFACTS=".verify-artifacts"
SCREENSHOTS="$ARTIFACTS/screenshots"
STEP_FILE="$ARTIFACTS/steps.tmp"

now_ms() { node -e 'process.stdout.write(String(Date.now()))'; }

log()  { printf '[verify] %s\n' "$*"; }
fail() { printf '[verify] ❌ %s\n' "$*" >&2; exit 1; }

# 清理并重建产物目录（报告从零生成，避免残留上一次的结果误导网关）
rm -rf "$SCREENSHOTS" "$ARTIFACTS/results" "$ARTIFACTS/report" \
       "$ARTIFACTS/playwright-raw.json" "$ARTIFACTS/metrics.json" "$ARTIFACTS/report.json" "$STEP_FILE"
mkdir -p "$SCREENSHOTS" "$ARTIFACTS/results"

TOTAL_START="$(now_ms)"
: > "$STEP_FILE"

run_step() {
  local name="$1"
  shift
  local step_start step_end
  step_start="$(now_ms)"
  log "▶ $name"
  if ! "$@"; then
    fail "步骤失败：$name"
  fi
  step_end="$(now_ms)"
  printf '%s|%s\n' "$name" "$(( step_end - step_start ))" >> "$STEP_FILE"
  log "✔ ${name}（$(( step_end - step_start ))ms）"
}

# 1~4：标准验证流水线
run_step "TypeScript 类型检查"        pnpm exec tsc --noEmit
run_step "架构隔离 ESLint"            pnpm exec eslint src tests --report-unused-disable-directives --max-warnings=0
run_step "Vite 生产构建"              pnpm exec vite build
run_step "Playwright 真机自证与截图"  pnpm exec playwright test tests/verify.spec.ts

[[ -f "$ARTIFACTS/metrics.json" ]] || fail "缺少 $ARTIFACTS/metrics.json（Playwright 用例未产出指标）"

TOTAL_MS=$(( $(now_ms) - TOTAL_START ))

# 5：收敛成网关约定的标准 report.json
STEP_FILE="$STEP_FILE" TOTAL_MS="$TOTAL_MS" node -e '
const fs = require("node:fs");
const steps = fs
  .readFileSync(process.env.STEP_FILE, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((line) => {
    const [name, durationMs] = line.split("|");
    return { name, status: "passed", durationMs: Number(durationMs) };
  });
const metrics = JSON.parse(fs.readFileSync(".verify-artifacts/metrics.json", "utf8"));
const report = {
  status: "passed",
  durationMs: Number(process.env.TOTAL_MS),
  checks: steps,
  metrics: [
    `首屏加载耗时: ${metrics.loadMs}ms`,
    `控制台 Warning 数: ${metrics.warningCount}`,
  ],
  screenshots: [
    ".verify-artifacts/screenshots/01-initial.png",
    ".verify-artifacts/screenshots/02-after-action.png",
  ],
};
fs.writeFileSync(".verify-artifacts/report.json", JSON.stringify(report, null, 2) + "\n");
'

rm -f "$STEP_FILE"
log "✔ 全部通过（总耗时 ${TOTAL_MS}ms），报告已生成："
cat "$ARTIFACTS/report.json"
