/**
 * Agent 可见的真机浏览器自证用例。
 * 产出：.verify-artifacts/screenshots/*.png 与 .verify-artifacts/metrics.json。
 */
import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const BASE_URL = 'http://127.0.0.1:4173';
const ARTIFACTS_DIR = path.resolve('.verify-artifacts');
const SCREENSHOTS_DIR = path.join(ARTIFACTS_DIR, 'screenshots');

const pageErrors: string[] = [];
const consoleErrors: string[] = [];
const consoleWarnings: string[] = [];
let loadMs = 0;

test('标准验证：初始态、连击计分、重置与零错误', async ({ page }) => {
  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
    if (message.type() === 'warning') consoleWarnings.push(message.text());
  });

  await page.goto(BASE_URL, { waitUntil: 'load' });
  loadMs = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const duration = Math.round((navigation?.loadEventEnd ?? 0) - (navigation?.startTime ?? 0));
    return duration > 0 ? duration : Math.round(performance.now());
  });

  // 初始态可见
  await expect(page.getByTestId('app-header')).toBeVisible();
  await expect(page.getByTestId('game-stage')).toBeVisible();
  await expect(page.getByTestId('score-value')).toHaveText('0');
  await expect(page.getByTestId('combo-value')).toHaveText('0');
  await expect(page.getByTestId('best-score-value')).toHaveText('0');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01-initial.png'), fullPage: true });

  // 连续两次命中：得分 2、连击 2
  await page.getByTestId('target-btn').click();
  await page.getByTestId('target-btn').click();
  await expect(page.getByTestId('score-value')).toHaveText('2');
  await expect(page.getByTestId('combo-value')).toHaveText('2');
  await expect(page.getByTestId('best-score-value')).toHaveText('2');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02-after-action.png'), fullPage: true });

  // 重置：得分归零、最高分保持
  await page.getByTestId('reset-btn').click();
  await expect(page.getByTestId('score-value')).toHaveText('0');
  await expect(page.getByTestId('combo-value')).toHaveText('0');
  await expect(page.getByTestId('best-score-value')).toHaveText('2');

  // 零运行时错误：pageerror 与 console.error 都必须为 0
  expect(pageErrors.length, `pageerror: ${pageErrors.join('; ')}`).toBe(0);
  expect(consoleErrors.length, `console.error: ${consoleErrors.join('; ')}`).toBe(0);
});

test.afterAll(() => {
  mkdirSync(ARTIFACTS_DIR, { recursive: true });
  writeFileSync(
    path.join(ARTIFACTS_DIR, 'metrics.json'),
    `${JSON.stringify({ loadMs, warningCount: consoleWarnings.length }, null, 2)}\n`,
    'utf8',
  );
});
