// After a successful add, the "Description" and "Amount" fields are empty again.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Description' }).fill('Coffee');
  await page.getByRole('textbox', { name: 'Amount' }).fill('4.50');
  await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Transactions' }).getByText('Coffee')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Description' })).toHaveValue('');
  await expect(page.getByRole('textbox', { name: 'Amount' })).toHaveValue('');
}
