// Clicking "Add" with the "Amount" field empty, zero or negative keeps the list unchanged and shows the message "Enter an amount greater than 0".
export default async ({ page, expect }) => {
  for (const amt of ['', '0', '-5']) {
    await page.getByRole('textbox', { name: 'Description' }).fill('Coffee');
    await page.getByRole('textbox', { name: 'Amount' }).fill(amt);
    await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-05');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByText('Enter an amount greater than 0')).toBeVisible();
    await expect(page.getByText('No transactions yet')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Transactions' }).getByRole('listitem')).toHaveCount(0);
    await page.reload();
  }
}
