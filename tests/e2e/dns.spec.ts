import { expect, test } from '@playwright/test';

test('DNS vertical slice: play, step jump, packet inspection, and progress restore', async ({
  page,
}) => {
  await page.goto('/protocol/dns');

  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await expect(page.getByTestId('step-button')).toHaveCount(5);
  await expect(page.getByTestId('packet-row')).toHaveCount(0);

  await expect(page.getByTestId('protocol-overview')).toBeVisible();
  await page.getByTestId('step-button').nth(1).click();
  await expect(page.getByTestId('step-detail')).toBeVisible();
  await expect(page.getByTestId('step-detail')).toContainText('步骤 2 / 5');
  await expect(page.getByTestId('step-facts')).toContainText('时间窗口');
  await expect(page.getByTestId('step-facts')).toContainText('600 ms – 1.10 s');
  await expect(page.getByTestId('protocol-overview')).toHaveCount(0);
  await page.getByRole('button', { name: '概览' }).click();
  await expect(page.getByTestId('protocol-overview')).toBeVisible();

  await page.getByTestId('timeline-reset').click();
  await expect(page.getByTestId('timeline-time')).toContainText('0 ms');
  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 5.00 s', {
    timeout: 12000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(8, { timeout: 12000 });
  await expect(page.getByText('已完成')).toBeVisible();

  await page.getByTestId('step-button').nth(2).click();
  await expect(page.getByTestId('timeline-time')).toContainText('1.10 s');
  await expect(page.getByTestId('packet-row')).toHaveCount(3);

  await page.getByTestId('packet-row').last().click();
  await expect(page.getByTestId('canvas-panel').getByTestId('inspector')).toBeVisible();
  await expect(page.getByTestId('context-rail').getByTestId('inspector')).toHaveCount(0);
  await page.getByRole('tab', { name: /DNS/ }).click();
  await page.getByText('事务 ID').click();
  await expect(page.getByTestId('field-detail')).toBeVisible();
  await expect(page.getByTestId('field-detail')).toContainText('bitOffset');

  await page.reload();
  await expect(page.getByTestId('timeline-time')).toContainText('1.10 s');
  await expect(page.getByTestId('step-button').nth(2)).toHaveAttribute('aria-current', 'step');
});
