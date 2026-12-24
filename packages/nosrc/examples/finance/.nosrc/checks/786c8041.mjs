// On a fresh visit, the "Category" selector in the "Add transaction" form offers "Food", "Transport", "Rent", "Salary" and "Other".
export default async ({ page, expect }) => {
  const sel = page.getByRole('combobox', { name: 'Category', exact: true });
  await expect(sel.getByRole('option')).toHaveText(['Food', 'Transport', 'Rent', 'Salary', 'Other']);
}
