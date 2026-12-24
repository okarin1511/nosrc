// Opening the "Categories" tab shows a list with "Food", "Transport", "Rent", "Salary" and "Other", each with a total of "0.00" on a fresh visit.
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Categories', exact: true }).click();
  const items = page.getByRole('listitem');
  for (const name of ['Food', 'Transport', 'Rent', 'Salary', 'Other']) {
    const row = items.filter({ hasText: name });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText('0.00');
  }
}
