// After choosing "Bob" in the "Current user" switcher and sending "Hi from Bob" in "general", the message shows the author "Bob".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hi from Bob');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hi from Bob' });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Bob');
}
