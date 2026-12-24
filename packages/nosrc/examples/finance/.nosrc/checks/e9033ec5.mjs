// The "Balance", "Income" and "Expenses" totals stay the same whatever filters are applied.
async function add(page, expect, type, desc, amt, cat, date) {
  await page.getByRole('combobox', { name: 'Type' }).selectOption(type);
  await page.getByRole('textbox', { name: 'Description' }).fill(desc);
  await page.getByRole('textbox', { name: 'Amount' }).fill(amt);
  await page.getByRole('combobox', { name: 'Category' }).selectOption(cat);
  await page.getByRole('textbox', { name: 'Date' }).fill(date);
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: desc })).toHaveCount(1);
}

export default async ({ page, expect }) => {
  await add(page, expect, 'Income', 'Paycheck', '1000', 'Salary', '2026-03-01');
  await add(page, expect, 'Expense', 'Coffee', '40', 'Food', '2026-03-05');
  const check = async () => {
    await expect(page.getByRole('status', { name: 'Balance' })).toHaveText('960.00');
    await expect(page.getByRole('status', { name: 'Income' })).toHaveText('1000.00');
    await expect(page.getByRole('status', { name: 'Expenses' })).toHaveText('40.00');
  };
  await check();
  await page.getByRole('combobox', { name: 'Show' }).selectOption('Income');
  await check();
  await page.getByLabel('Filter by category').selectOption('Food');
  await check();
  await page.getByRole('textbox', { name: 'Search' }).fill('zzz');
  await check();
}
