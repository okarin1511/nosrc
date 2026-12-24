// After clicking "Edit" and then clicking the "Cancel" button, the form is empty again, the "Add" button is back, and the row is unchanged.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Coffee');
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('4.50');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const rows = page.getByRole('region', { name: 'Transactions', exact: true }).getByRole('listitem').filter({ hasText: 'Coffee' });
  await expect(rows).toHaveCount(1);
  await rows.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Description', exact: true })).toHaveValue('');
  await expect(page.getByRole('textbox', { name: 'Amount', exact: true })).toHaveValue('');
  await expect(page.getByRole('textbox', { name: 'Date', exact: true })).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Add', exact: true })).toBeVisible();
  await expect(rows).toHaveCount(1);
  for (const t of ['Coffee', 'Food', '2026-03-05', '4.50']) await expect(rows).toContainText(t);
}
