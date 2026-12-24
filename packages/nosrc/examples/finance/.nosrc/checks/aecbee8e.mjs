// Typing "zzz" in the "Search" field shows the message "No matching transactions" in place of the list.
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type' }).selectOption('Expense');
  await page.getByRole('textbox', { name: 'Description' }).fill('Coffee');
  await page.getByRole('textbox', { name: 'Amount' }).fill('4.50');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Coffee' })).toHaveCount(1);
  await page.getByRole('textbox', { name: 'Search' }).fill('zzz');
  await expect(page.getByText('No matching transactions')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Coffee' })).toHaveCount(0);
}
