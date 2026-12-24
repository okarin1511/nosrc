// After sending "Lunch?" to "Bob" as "Alice", switching to "Carol" and clicking "Alice" under "Direct messages", "Lunch?" is not shown.
export default async ({ page, expect }) => {
  await page.getByRole('list', { name: 'People' }).getByRole('button', { name: 'Bob' }).click();
  await page.getByRole('textbox', { name: 'Message' }).fill('Lunch?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('list', { name: 'Messages' }).getByText('Lunch?')).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user' }).selectOption('Carol');
  await page.getByRole('list', { name: 'People' }).getByRole('button', { name: 'Alice' }).click();
  await expect(page.getByRole('heading', { name: 'Alice' })).toBeVisible();
  await expect(page.getByText('Lunch?')).toHaveCount(0);
}
