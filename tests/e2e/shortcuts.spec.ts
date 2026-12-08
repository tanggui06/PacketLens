import { expect, test } from '@playwright/test';

test('keyboard shortcuts, help dialog, catalog collapse, and focus mode', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');

  await page.keyboard.press('?');
  await expect(page.getByTestId('shortcuts-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('shortcuts-dialog')).toHaveCount(0);

  await page.getByTestId('shortcuts-trigger').click();
  await expect(page.getByTestId('shortcuts-dialog')).toBeVisible();
  await page.getByRole('button', { name: '关闭快捷键帮助' }).click();
  await expect(page.getByTestId('shortcuts-dialog')).toHaveCount(0);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

  await page.keyboard.press('Space');
  await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 5.00 s', {
    timeout: 12000,
  });

  await page.getByRole('button', { name: '重置', exact: true }).click();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('timeline-time')).toContainText('600 ms / 5.00 s');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('timeline-time')).toContainText('850 ms / 5.00 s');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('timeline-time')).toContainText('600 ms / 5.00 s');

  await page.keyboard.press('3');
  await expect(page.getByTestId('timeline-time')).toContainText('1.10 s / 5.00 s');
  await expect(page.getByTestId('step-detail')).toBeVisible();

  await page.keyboard.press('l');
  await expect(page.getByTestId('catalog')).toBeHidden();
  await expect(page.getByTestId('protocol-workspace')).toHaveAttribute('data-sidebar', 'closed');

  await page.reload();
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await expect(page.getByTestId('catalog')).toBeHidden();
  await page.keyboard.press('l');
  await expect(page.getByTestId('catalog')).toBeVisible();

  await page.keyboard.press('f');
  await expect(page.getByTestId('protocol-workspace')).toHaveAttribute('data-focus', 'true');
  await expect(page.getByTestId('context-rail')).toBeHidden();
  await expect(page.getByTestId('catalog')).toBeHidden();

  await page.keyboard.press('f');
  await expect(page.getByTestId('protocol-workspace')).not.toHaveAttribute('data-focus');
  await expect(page.getByTestId('context-rail')).toBeVisible();
});
