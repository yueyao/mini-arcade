/**
 * 独立留出集：Agent 无权修改（scripts/check-agent-diff.sh 拦截）。
 * 验证跨版本不变量：首屏时限、无水平溢出、连点稳定性、最高分守恒。
 */
import { expect, test } from '@playwright/test';

const BASE_URL = 'http://127.0.0.1:4173';

test('留出不变量：3 秒首屏、无水平溢出、5 连点稳定、最高分守恒', async ({ page }) => {
  const startedAt = Date.now();
  let uncaughtErrors = 0;
  page.on('pageerror', () => {
    uncaughtErrors += 1;
  });

  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

  // 首屏 3 秒内渲染完成
  await expect(page.getByTestId('app-header')).toBeVisible({ timeout: 3000 });
  await expect(page.getByTestId('game-stage')).toBeVisible();
  expect(Date.now() - startedAt).toBeLessThan(3000);

  // 无水平滚动条溢出
  const noHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(noHorizontalOverflow).toBe(true);

  // 连续快速点击 5 次
  for (let index = 0; index < 5; index += 1) {
    await page.getByTestId('target-btn').click();
  }

  // 不产生任何未捕获异常
  expect(uncaughtErrors).toBe(0);

  // 不变量：bestScore >= score
  const [score, bestScore] = await page.evaluate(() => [
    Number(document.querySelector('[data-testid="score-value"]')?.textContent ?? 'NaN'),
    Number(document.querySelector('[data-testid="best-score-value"]')?.textContent ?? 'NaN'),
  ]);
  expect(bestScore).toBeGreaterThanOrEqual(score);
});
