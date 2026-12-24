// Clicking "Set budget" with the "Monthly limit" field empty or zero shows the message "Enter a limit greater than 0" and adds nothing.
export default async ({ page, expect }) => {
  const tab = page.getByRole('tab', { name: 'Budgets' })
    .or(page.getByRole('button', { name: 'Budgets' }))
    .or(page.getByRole('link', { name: 'Budgets' }));
  await tab.click();
  await page.getByRole('combobox', { name: 'Budget category' }).selectOption('Food');
  await page.getByRole('button', { name: 'Set budget' }).click();
  await expect(page.getByText('Enter a limit greater than 0')).toBeVisible();
  await expect(page.getByText('No budgets set')).toBeVisible();
  await page.getByRole('textbox', { name: 'Monthly limit' }).fill('0');
  await page.getByRole('button', { name: 'Set budget' }).click();
  await expect(page.getByText('Enter a limit greater than 0')).toBeVisible();
  await expect(page.getByText('No budgets set')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Food' })).toHaveCount(0);
}
