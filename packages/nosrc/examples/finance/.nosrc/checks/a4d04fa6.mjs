// Clicking "Add" with the "Description" field empty keeps the list unchanged and shows the message "Description is required".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('5');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('Description is required')).toBeVisible();
  await expect(page.getByText('No transactions yet')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Transactions', exact: true }).getByRole('listitem')).toHaveCount(0);
}
