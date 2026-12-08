import { expect, test } from '@playwright/test';

test('updates the document title and focus on top-level route changes', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('PacketLens · 网络协议可视化实验室');

  await page.getByTestId('home-start').click();
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await expect(page).toHaveTitle('DNS · PacketLens');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByTestId('route-status')).toHaveText('DNS · PacketLens');

  await page.getByTestId('step-button').nth(1).click();
  await expect(page.getByTestId('step-detail')).toBeVisible();
  await expect(page).toHaveTitle(/· DNS · PacketLens$/);
  await expect(page.getByRole('main')).not.toBeFocused();
});

test('restores the title from a deep link', async ({ page }) => {
  await page.goto('/protocol/tcp/step/3');
  await expect(page.getByTestId('protocol-title')).toHaveText('TCP');
  await expect(page).toHaveTitle(/· TCP · PacketLens$/);
});
