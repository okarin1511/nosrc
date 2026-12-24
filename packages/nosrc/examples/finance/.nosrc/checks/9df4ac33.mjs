// Each transaction row has an "Edit" button that fills the form with that transaction's values and changes the "Add" button to "Save".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Income');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Paycheck');
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('1000');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Salary');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-01');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const row = page.getByRole('region', { name: 'Transactions', exact: true }).getByRole('listitem').filter({ hasText: 'Paycheck' });
  await expect(row).toHaveCount(1);
  await row.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'Type', exact: true })).toHaveValue('Income');
  await expect(page.getByRole('textbox', { name: 'Description', exact: true })).toHaveValue('Paycheck');
  await expect(page.getByRole('textbox', { name: 'Amount', exact: true })).toHaveValue('1000');
  await expect(page.getByRole('combobox', { name: 'Category', exact: true })).toHaveValue('Salary');
  await expect(page.getByRole('textbox', { name: 'Date', exact: true })).toHaveValue('2026-03-01');
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add', exact: true })).toHaveCount(0);
}
