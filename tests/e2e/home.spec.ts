import { expect, test } from '@playwright/test';

test('home progress summary and continue learning', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('home-start')).toBeVisible();
  await expect(page.getByTestId('home-progress')).toHaveCount(0);

  await page.getByTestId('home-start').click();
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await page.getByTestId('step-button').nth(2).click();
  await expect(page.getByTestId('step-detail')).toBeVisible();

  await page.goto('/');
  await expect(page.getByTestId('home-progress')).toContainText('已完成 0 / 6 个协议');
  await expect(page.getByTestId('home-progress')).toContainText('1 个进行中');
  await expect(page.getByTestId('home-continue')).toHaveAttribute('href', '/protocol/dns/step/3');

  await page.getByTestId('home-continue').click();
  await expect(page.getByTestId('timeline-time')).toContainText('1.10 s / 5.00 s');
  await expect(page.getByTestId('step-detail')).toBeVisible();
});
