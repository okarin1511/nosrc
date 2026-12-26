// After switching "Current user" to "Bob" and sending "Hi Alice", the message list shows "Bob" next to "Hi Alice".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hi Alice');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hi Alice' });
  await expect(item).toContainText('Bob');
}
