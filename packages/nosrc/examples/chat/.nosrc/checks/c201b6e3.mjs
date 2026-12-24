// After "Alice" sends "Ping" in "general" and the current user is switched to "Bob" while "random" is open, the "general" entry in the "Channels" list shows an unread count of "1".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Ping');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true })).toContainText('Ping');
  const channels = page.getByRole('list', { name: 'Channels', exact: true });
  await channels.getByRole('button', { name: 'random', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'random', level: 1 })).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  const general = channels.getByRole('listitem').filter({ hasText: 'general' });
  await expect(general).toContainText('1');
}
