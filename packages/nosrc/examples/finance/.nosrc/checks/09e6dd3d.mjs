// On a fresh visit, the "Budgets" tab shows the message "No budgets set".
export default async ({ page, expect }) => {
  const tab = page.getByRole('tab', { name: 'Budgets' })
    .or(page.getByRole('button', { name: 'Budgets' }))
    .or(page.getByRole('link', { name: 'Budgets' }));
  await tab.click();
  await expect(page.getByText('No budgets set')).toBeVisible();
}
