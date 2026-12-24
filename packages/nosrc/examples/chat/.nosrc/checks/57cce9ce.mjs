// After sending "Lunch?" to "Bob" as "Alice", switching to "Carol" and clicking "Alice" under "Direct messages", "Lunch?" is not shown.
export default async ({ page, expect }) => {
  await page.getByRole('list', { name: 'People', exact: true }).getByRole('button', { name: 'Bob', exact: true }).click();
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Lunch?');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Lunch?')).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Carol');
  await page.getByRole('list', { name: 'People', exact: true }).getByRole('button', { name: 'Alice', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Alice', exact: true })).toBeVisible();
  await expect(page.getByText('Lunch?')).toHaveCount(0);
}
