// Each transaction row has an "Edit" button that fills the form with that transaction's values and changes the "Add" button to "Save".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type' }).selectOption('Income');
  await page.getByRole('textbox', { name: 'Description' }).fill('Paycheck');
  await page.getByRole('textbox', { name: 'Amount' }).fill('1000');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Salary');
  await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-01');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const row = page.getByRole('region', { name: 'Transactions' }).getByRole('listitem').filter({ hasText: 'Paycheck' });
  await expect(row).toHaveCount(1);
  await row.getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByRole('combobox', { name: 'Type' })).toHaveValue('Income');
  await expect(page.getByRole('textbox', { name: 'Description' })).toHaveValue('Paycheck');
  await expect(page.getByRole('textbox', { name: 'Amount' })).toHaveValue('1000');
  await expect(page.getByRole('combobox', { name: 'Category' })).toHaveValue('Salary');
  await expect(page.getByRole('textbox', { name: 'Date' })).toHaveValue('2026-03-01');
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add', exact: true })).toHaveCount(0);
}
