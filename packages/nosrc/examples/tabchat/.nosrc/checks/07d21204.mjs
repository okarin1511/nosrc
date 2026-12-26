// Choosing "Bob" as current user in the second tab leaves the first tab's "Current user" still showing "Alice".
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await second.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  await expect(second.getByRole('combobox', { name: 'Current user', exact: true })).toHaveValue('Bob');
  await expect(page.getByRole('combobox', { name: 'Current user', exact: true })).toHaveValue('Alice');
}
