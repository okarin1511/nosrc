// After clicking "Edit" on "Coffee", changing the "Amount" field to "6.00" and clicking "Save", the row shows "6.00" and the list still has only one "Coffee" row.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Description' }).fill('Coffee');
  await page.getByRole('textbox', { name: 'Amount' }).fill('4.50');
  await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const rows = page.getByRole('region', { name: 'Transactions' }).getByRole('listitem').filter({ hasText: 'Coffee' });
  await expect(rows).toHaveCount(1);
  await rows.getByRole('button', { name: 'Edit' }).click();
  await page.getByRole('textbox', { name: 'Amount' }).fill('6.00');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('6.00');
  await expect(rows).not.toContainText('4.50');
}
