// After the second tab sends "Ping" in "general" while the first tab has "random" selected, the "general" entry in the first tab's "Channels" list shows an unread count of "1" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const list = page.getByRole('list', { name: 'Channels', exact: true });
  await page.getByRole('textbox', { name: 'New channel', exact: true }).fill('random');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'random', exact: true })).toBeVisible();
  await second.getByRole('textbox', { name: 'Message', exact: true }).fill('Ping');
  await second.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(second.getByRole('list', { name: 'Messages', exact: true }).getByText('Ping')).toBeVisible();
  await expect(list.getByRole('listitem').filter({ hasText: 'general' })).toContainText('1', { timeout: 8000 });
}
