import { expect, test } from '@playwright/test';

test('command palette searches protocols, steps, and fields', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');

  await page.keyboard.press('Control+K');
  await expect(page.getByTestId('command-palette')).toBeVisible();
  await page.getByTestId('command-input').fill('tls');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/protocol\/tls$/);
  await expect(page.getByTestId('protocol-title')).toHaveText('TLS');

  await page.getByTestId('search-trigger').click();
  await expect(page.getByTestId('command-palette')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('command-palette')).toHaveCount(0);

  await page.goto('/protocol/dns');
  await page.getByTestId('search-trigger').click();
  await page.getByTestId('command-input').fill('根服务器');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/protocol\/dns\/step\/2$/);
  await expect(page.getByTestId('step-detail')).toContainText('根服务器');

  await page.getByTestId('search-trigger').click();
  await page.getByTestId('command-input').fill('事务 ID');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/protocol\/dns\/step\/1\?packet=dns-packet-1&field=/);
  await expect(page.getByTestId('inspector')).toBeVisible();
  await expect(page.getByTestId('field-detail')).toContainText('事务 ID');
});
