import { expect, test } from '@playwright/test';

test('deep links restore step and view, update the URL, and fall back cleanly', async ({
  page,
}) => {
  await page.goto('/protocol/dns/step/3?view=sequence');

  await expect(page.getByTestId('timeline-time')).toContainText('1.10 s / 5.00 s');
  await expect(page.getByTestId('step-detail')).toBeVisible();
  await expect(page.getByTestId('step-detail')).toContainText('.com 顶级域服务器');
  await expect(page.getByTestId('sequence-view')).toBeVisible();
  await expect(page.getByTestId('view-sequence')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByTestId('protocol-overview')).toHaveCount(0);

  await page.getByRole('button', { name: '概览' }).click();
  await expect(page).toHaveURL(/\/protocol\/dns\?view=sequence$/);
  await expect(page.getByTestId('protocol-overview')).toBeVisible();

  await page.getByTestId('step-button').nth(3).click();
  await expect(page).toHaveURL(/\/protocol\/dns\/step\/4\?view=sequence$/);
  await expect(page.getByTestId('timeline-time')).toContainText('2.10 s / 5.00 s');
  await expect(page.getByTestId('step-detail')).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/protocol\/dns\/step\/4\?view=sequence$/);
  await expect(page.getByTestId('timeline-time')).toContainText('2.10 s / 5.00 s');
  await expect(page.getByTestId('step-detail')).toBeVisible();

  await page.goto('/protocol/dns/step/99');
  await expect(page.getByTestId('protocol-overview')).toBeVisible();
  await expect(page.getByTestId('step-detail')).toHaveCount(0);
});
