// Entering a month with no transactions, such as "2025-01", shows the message "No transactions in this month".
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Summary', exact: true }).click();
  await page.getByRole('textbox', { name: 'Month', exact: true }).fill('2025-01');
  await expect(page.getByText('No transactions in this month')).toBeVisible();
}
