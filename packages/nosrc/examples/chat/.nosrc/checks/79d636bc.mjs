// After sending "Hi from Alice" as "Alice", switching to "Bob" and opening "general", "Hi from Alice" is still shown with the author "Alice".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hi from Alice');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Hi from Alice')).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  await page.getByRole('list', { name: 'Channels', exact: true }).getByRole('button', { name: 'general', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hi from Alice' });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Alice');
}
