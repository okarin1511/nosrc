// After sending "Hi from Alice" as "Alice", switching to "Bob" and opening "general", "Hi from Alice" is still shown with the author "Alice".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hi from Alice');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('list', { name: 'Messages' }).getByText('Hi from Alice')).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user' }).selectOption('Bob');
  await page.getByRole('list', { name: 'Channels' }).getByRole('button', { name: 'general' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Hi from Alice' });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Alice');
}
