// After sending "Lunch?" to "Bob" as "Alice", switching to "Bob" and clicking "Alice" under "Direct messages", "Lunch?" is shown with the author "Alice".
export default async ({ page, expect }) => {
  await page.getByRole('list', { name: 'People', exact: true }).getByRole('button', { name: 'Bob', exact: true }).click();
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Lunch?');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Lunch?')).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  await page.getByRole('list', { name: 'People', exact: true }).getByRole('button', { name: 'Alice', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Lunch?' });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Alice');
}
