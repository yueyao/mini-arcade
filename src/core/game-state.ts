/**
 * Mini Arcade · 纯状态与规则层。
 *
 * 架构红线：本文件（src/core/**）严禁导入 DOM / window / document，
 * 也严禁依赖 ui 层。所有函数必须是纯函数（同一输入恒得同一输出）。
 */
export type Theme = 'light' | 'dark';

export interface GameState {
  readonly score: number;
  readonly combo: number;
  readonly bestScore: number;
  /** 靶心坐标（百分比 5~95），由 ui 层渲染 */
  readonly targetX: number;
  readonly targetY: number;
  readonly theme: Theme;
}

/** 靶心可落点的安全区间，防止渲染溢出舞台。 */
export const TARGET_MIN = 5;
export const TARGET_MAX = 95;

function clampTarget(value: number): number {
  return Math.min(TARGET_MAX, Math.max(TARGET_MIN, value));
}

export function createInitialState(theme: Theme = 'light'): GameState {
  return { score: 0, combo: 0, bestScore: 0, targetX: 50, targetY: 50, theme };
}

/** 命中：得分 +1、连击 +1、刷新最高分，并把靶心移动到下一个坐标。 */
export function hitTarget(state: GameState, nextX: number, nextY: number): GameState {
  const score = state.score + 1;
  const combo = state.combo + 1;
  return {
    ...state,
    score,
    combo,
    bestScore: Math.max(state.bestScore, score),
    targetX: clampTarget(nextX),
    targetY: clampTarget(nextY),
  };
}

/** 重置当前对局：分数与连击归零，保留最高分与主题。 */
export function resetGame(state: GameState): GameState {
  return { ...state, score: 0, combo: 0 };
}
