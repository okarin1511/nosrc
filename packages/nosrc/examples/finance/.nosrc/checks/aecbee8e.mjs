// Typing "zzz" in the "Search" field shows the message "No matching transactions" in place of the list.
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Expense');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Coffee');
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('4.50');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Coffee' })).toHaveCount(1);
  await page.getByRole('textbox', { name: 'Search', exact: true }).fill('zzz');
  await expect(page.getByText('No matching transactions')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Coffee' })).toHaveCount(0);
}
