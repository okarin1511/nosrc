// On a fresh visit the "Current user" switcher shows "Alice" as selected, and offers "Alice", "Bob" and "Carol".
export default async ({ page, expect }) => {
  const s = page.getByRole('combobox', { name: 'Current user', exact: true });
  await expect(s).toHaveValue('Alice');
  await expect(s.getByRole('option', { name: 'Alice', exact: true })).toHaveCount(1);
  await expect(s.getByRole('option', { name: 'Bob', exact: true })).toHaveCount(1);
  await expect(s.getByRole('option', { name: 'Carol', exact: true })).toHaveCount(1);
}
