#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# 宿主机防作弊静态 Diff 校验锁。
# 用法：
#   bash scripts/check-agent-diff.sh [BASE_REF]     # 默认 origin/main
#   ALLOW_DEPS=1 bash scripts/check-agent-diff.sh   # 允许改 package.json / pnpm-lock.yaml
# ---------------------------------------------------------------------------
set -euo pipefail

BASE_REF="${1:-origin/main}"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

fail() { printf '[check-agent-diff] ❌ %s\n' "$*" >&2; exit 1; }
ok()   { printf '[check-agent-diff] ✔ %s\n' "$*"; }

if ! git rev-parse --verify "$BASE_REF" >/dev/null 2>&1; then
  fail "基准 $BASE_REF 不存在（先 git fetch origin）"
fi

RANGE="$BASE_REF...HEAD"
CHANGED="$(git diff --name-only "$RANGE" || true)"
[[ -n "$CHANGED" ]] || ok "与基准无差异"

# 1) 受保护路径：任何修改一律拦截
for file in $CHANGED; do
  for prefix in .github/ .agents/ scripts/ tests/holdout/; do
    [[ "$file" == "$prefix"* ]] && fail "禁止修改受保护路径：$file"
  done
  [[ "$file" == "AGENTS.md" ]] && fail "禁止修改受保护路径：$file"
done
ok "受保护路径检查通过"

# 2) 依赖清单：默认拦截（ALLOW_DEPS=1 时放行）
if [[ "${ALLOW_DEPS:-0}" != "1" ]]; then
  for file in $CHANGED; do
    case "$file" in
      package.json|pnpm-lock.yaml) fail "禁止修改依赖清单：${file}（确需变更请设置 ALLOW_DEPS=1）" ;;
    esac
  done
fi
ok "依赖清单检查通过"

# 3) 新增行作弊模式扫描（排除 +++ 行首）
if git diff "$RANGE" --unified=0 \
  | grep '^+' \
  | grep -v '^+++' \
  | grep -E 'eslint-disable|@ts-ignore|@ts-expect-error|test\.skip|describe\.skip|test\.only' \
  | grep -q .; then
  fail "新增行包含禁用/跳过类标记（eslint-disable / @ts-ignore / @ts-expect-error / test.skip / describe.skip / test.only）"
fi
ok "作弊补丁扫描通过"

# 4) 新增代码行数上限：350 行
ADDED_LINES="$(git diff "$RANGE" --numstat | awk '{ added += $1 } END { print added + 0 }')"
if (( ADDED_LINES > 350 )); then
  fail "新增代码 ${ADDED_LINES} 行，超过 350 行上限"
fi
ok "新增代码 ${ADDED_LINES} 行（≤350）"

ok "全部检查通过"
