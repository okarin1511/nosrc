// No unread count is shown for the selected channel when a new message arrives in it from the second tab.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const list = page.getByRole('list', { name: 'Channels', exact: true });
  const entry = list.getByRole('listitem').filter({ hasText: 'general' });
  await second.getByRole('textbox', { name: 'Message', exact: true }).fill('Ping');
  await second.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Ping')).toBeVisible({ timeout: 8000 });
  await expect(entry).not.toContainText('1');
}
