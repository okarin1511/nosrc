// After clicking "general" in the first tab, its unread count disappears.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const list = page.getByRole('list', { name: 'Channels', exact: true });
  const entry = list.getByRole('listitem').filter({ hasText: 'general' });
  await page.getByRole('textbox', { name: 'New channel', exact: true }).fill('random');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'random', exact: true })).toBeVisible();
  await second.getByRole('textbox', { name: 'Message', exact: true }).fill('Ping');
  await second.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(entry).toContainText('1', { timeout: 8000 });
  await list.getByRole('button', { name: 'general' }).click();
  await expect(page.getByRole('heading', { name: 'general', exact: true })).toBeVisible();
  await expect(entry).not.toContainText('1');
}
