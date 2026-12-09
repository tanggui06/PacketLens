import { expect, test } from '@playwright/test';

test('step jumps mark only the opened step, persist, and reset', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-overview')).toContainText('已看步骤: 0/5');

  await page.getByTestId('step-button').nth(3).click();
  await expect(page.getByTestId('step-detail')).toBeVisible();
  await expect(page.getByRole('img', { name: '已看步骤' })).toHaveCount(1);

  await page.getByRole('button', { name: '概览' }).click();
  await expect(page.getByTestId('protocol-overview')).toContainText('已看步骤: 1/5');

  await page.reload();
  await expect(page.getByTestId('protocol-overview')).toContainText('已看步骤: 1/5');
  await expect(page.getByTestId('timeline-time')).toContainText('2.10 s / 5.00 s');

  await page.getByRole('button', { name: '重置进度' }).click();
  await expect(page.getByTestId('protocol-overview')).toContainText('已看步骤: 0/5');
  await expect(page.getByRole('img', { name: '已看步骤' })).toHaveCount(0);
});

test('single-step crossing marks steps and completion needs the final step', async ({ page }) => {
  await page.goto('/protocol/dns');

  const badge = page.getByTestId('protocol-overview');
  const arrivals = ['600 ms', '850 ms', '1.10 s', '1.60 s', '2.10 s', '3.10 s', '4.05 s', '4.60 s'];
  for (const arrival of arrivals) {
    await page.getByTestId('timeline-single-step').click();
    await expect(page.getByTestId('timeline-time')).toContainText(arrival, { timeout: 12000 });
  }

  await expect(page.getByTestId('timeline-time')).toContainText('4.60 s / 5.00 s');
  await expect(badge).toContainText('已看步骤: 4/5');
  await expect(page.getByText('已完成')).toHaveCount(0);
  await expect(page.getByTestId('timeline-play')).toHaveText('播放', { timeout: 3000 });

  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 5.00 s', {
    timeout: 12000,
  });
  await expect(badge).toContainText('已看步骤: 5/5');
  await expect(page.getByText('已完成')).toBeVisible();
});
