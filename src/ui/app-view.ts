/**
 * Mini Arcade · 视图渲染与事件绑定层。
 *
 * 职责：把 core 层的纯状态渲染进 DOM、绑定交互事件。
 * 规则：这里只调用 core 层纯函数，不在这里写任何游戏规则。
 */
import { createInitialState, hitTarget, resetGame, TARGET_MAX, TARGET_MIN, type GameState, type Theme } from '../core/game-state';

/** 确定性坐标步进：同一序列的点击产生完全可复现的靶心轨迹（可测）。 */
function nextCoordinate(current: number): number {
  const stepped = (current * 37 + 17) % (TARGET_MAX - TARGET_MIN);
  return TARGET_MIN + stepped;
}

interface ElementAttrs {
  readonly [key: string]: string;
}

function el(tag: string, attrs: ElementAttrs = {}, children: readonly Node[] = []): HTMLElement {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    element.setAttribute(key, value);
  }
  for (const child of children) {
    element.append(child);
  }
  return element;
}

function text(value: string): Text {
  return document.createTextNode(value);
}

function applyTheme(theme: Theme): void {
  document.documentElement.dataset['theme'] = theme;
}

/**
 * 挂载应用：返回一个可以读取最新状态的访问器（供调试与测试使用）。
 */
export function mountApp(root: HTMLElement, initialState: GameState = createInitialState()): () => GameState {
  let state = initialState;
  applyTheme(state.theme);

  const scoreValue = el('span', { 'data-testid': 'score-value', class: 'stat-value' }, [text('0')]);
  const comboValue = el('span', { 'data-testid': 'combo-value', class: 'stat-value' }, [text('0')]);
  const bestValue = el('span', { 'data-testid': 'best-score-value', class: 'stat-value' }, [text('0')]);

  const themeToggle = el('button', { 'data-testid': 'theme-toggle', class: 'theme-toggle', type: 'button' }, [
    text('主题'),
  ]);
  const header = el('header', { 'data-testid': 'app-header', class: 'app-header' }, [
    el('h1', { class: 'app-title' }, [text('Mini Arcade')]),
    el('p', { class: 'app-subtitle' }, [text('反应点击靶场')]),
    themeToggle,
  ]);

  const targetBtn = el('button', { 'data-testid': 'target-btn', class: 'target-btn', type: 'button' }, [text('🎯')]);
  const stage = el('div', { 'data-testid': 'game-stage', class: 'game-stage' }, [targetBtn]);

  const resetBtn = el('button', { 'data-testid': 'reset-btn', class: 'reset-btn', type: 'button' }, [text('重置')]);

  const card = el('section', { class: 'card' }, [
    header,
    el('div', { class: 'stats' }, [
      el('div', { class: 'stat' }, [el('span', { class: 'stat-label' }, [text('得分')]), scoreValue]),
      el('div', { class: 'stat' }, [el('span', { class: 'stat-label' }, [text('连击')]), comboValue]),
      el('div', { class: 'stat' }, [el('span', { class: 'stat-label' }, [text('最高分')]), bestValue]),
    ]),
    stage,
    resetBtn,
  ]);

  root.replaceChildren(card);

  const render = (): void => {
    scoreValue.textContent = String(state.score);
    comboValue.textContent = String(state.combo);
    bestValue.textContent = String(state.bestScore);
    targetBtn.style.left = `${state.targetX}%`;
    targetBtn.style.top = `${state.targetY}%`;
  };

  targetBtn.addEventListener('click', () => {
    state = hitTarget(state, nextCoordinate(state.targetX), nextCoordinate(state.targetY));
    render();
  });

  resetBtn.addEventListener('click', () => {
    state = resetGame(state);
    render();
  });

  themeToggle.addEventListener('click', () => {
    state = { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    applyTheme(state.theme);
  });

  render();
  return () => state;
}
