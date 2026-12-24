// On a fresh visit, the "Transactions" view is shown with the "Balance" showing "0.00", "Income" showing "0.00", "Expenses" showing "0.00", and the message "No transactions yet" in place of the list.
export default async ({ page, expect }) => {
  await expect(page.getByRole('status', { name: 'Balance', exact: true })).toHaveText('0.00');
  await expect(page.getByRole('status', { name: 'Income', exact: true })).toHaveText('0.00');
  await expect(page.getByRole('status', { name: 'Expenses', exact: true })).toHaveText('0.00');
  await expect(page.getByText('No transactions yet')).toBeVisible();
}
