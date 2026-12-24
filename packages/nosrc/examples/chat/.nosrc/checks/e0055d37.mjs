// After "Bob" opens "general" with an unread count of "1", the unread count on "general" is no longer shown.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Ping');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true })).toContainText('Ping');
  const channels = page.getByRole('list', { name: 'Channels', exact: true });
  await channels.getByRole('button', { name: 'random', exact: true }).click();
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  const general = channels.getByRole('listitem').filter({ hasText: 'general' });
  await expect(general).toContainText('1');
  await general.getByRole('button').click();
  await expect(page.getByRole('heading', { name: 'general', level: 1 })).toBeVisible();
  await expect(general).not.toContainText('1');
}
