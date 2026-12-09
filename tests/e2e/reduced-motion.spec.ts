import { expect, test } from '@playwright/test';

test('reduced motion disables travel animation but keeps the core flow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');

  await page.getByTestId('timeline-play').click();
  await page.waitForTimeout(200);
  await expect(page.getByTestId('static-packet').first()).toBeVisible();
  await expect(page.getByTestId('in-flight-label').first()).toBeHidden();

  await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 5.00 s', {
    timeout: 12000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(8);

  await page.getByTestId('step-button').nth(2).click();
  await page.getByTestId('packet-row').last().click();
  await expect(page.getByTestId('inspector')).toBeVisible();
  await expect(page.getByTestId('field-detail')).toHaveCount(0);
});
