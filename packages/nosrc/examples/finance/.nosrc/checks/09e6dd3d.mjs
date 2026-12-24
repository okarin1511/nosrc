// On a fresh visit, the "Budgets" tab shows the message "No budgets set".
export default async ({ page, expect }) => {
  const tab = page.getByRole('tab', { name: 'Budgets', exact: true })
    .or(page.getByRole('button', { name: 'Budgets', exact: true }))
    .or(page.getByRole('link', { name: 'Budgets', exact: true }));
  await tab.click();
  await expect(page.getByText('No budgets set')).toBeVisible();
}
