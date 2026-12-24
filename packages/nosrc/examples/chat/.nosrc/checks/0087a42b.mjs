// After choosing "Bob" in the "Current user" switcher and sending "Hi from Bob" in "general", the message shows the author "Bob".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Current user' }).selectOption('Bob');
  await page.getByRole('textbox', { name: 'Message' }).fill('Hi from Bob');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Hi from Bob' });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Bob');
}
