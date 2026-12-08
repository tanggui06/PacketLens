import { expect, test } from '@playwright/test';

test('single-key shortcuts can be disabled, persist, and leave search available', async ({
  page,
}) => {
  await page.goto('/protocol/tcp');
  await expect(page.getByTestId('protocol-title')).toHaveText('TCP');

  await page.keyboard.press('?');
  const dialog = page.getByTestId('shortcuts-dialog');
  await expect(dialog).toBeVisible();
  const toggle = page.getByTestId('shortcuts-toggle');
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

  await page.keyboard.press('Space');
  await page.waitForTimeout(150);
  await expect(page.getByTestId('timeline-play')).toHaveText('播放');
  await expect(page.getByTestId('timeline-time')).toContainText('0 ms');

  await page.keyboard.press('Control+k');
  await expect(page.getByTestId('command-palette')).toBeVisible();
  await page.keyboard.press('Escape');

  await page.reload();
  await expect(page.getByTestId('protocol-title')).toHaveText('TCP');
  await page.keyboard.press('Space');
  await page.waitForTimeout(150);
  await expect(page.getByTestId('timeline-play')).toHaveText('播放');

  await page.getByTestId('shortcuts-trigger').click();
  await page.getByTestId('shortcuts-toggle').click();
  await page.keyboard.press('Escape');
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('Space');
  await expect(page.getByTestId('timeline-play')).toHaveText('暂停');
});

test('workspace view tabs support arrow-key navigation', async ({ page }) => {
  await page.goto('/protocol/dns');
  const topologyTab = page.getByTestId('view-topology');
  const sequenceTab = page.getByTestId('view-sequence');
  await expect(topologyTab).toHaveAttribute('aria-selected', 'true');
  await topologyTab.focus();
  await page.keyboard.press('ArrowRight');
  await expect(sequenceTab).toHaveAttribute('aria-selected', 'true');
  await expect(sequenceTab).toBeFocused();
  await expect(page.getByTestId('sequence-view')).toBeVisible();
  await expect(page.getByRole('tabpanel')).toHaveAttribute(
    'aria-labelledby',
    'workspace-view-tab-sequence',
  );
});
