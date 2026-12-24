// After sending "Lunch?" to "Bob" as "Alice", switching to "Bob" and clicking "Alice" under "Direct messages", "Lunch?" is shown with the author "Alice".
export default async ({ page, expect }) => {
  await page.getByRole('list', { name: 'People' }).getByRole('button', { name: 'Bob' }).click();
  await page.getByRole('textbox', { name: 'Message' }).fill('Lunch?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('list', { name: 'Messages' }).getByText('Lunch?')).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user' }).selectOption('Bob');
  await page.getByRole('list', { name: 'People' }).getByRole('button', { name: 'Alice' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Lunch?' });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Alice');
}
