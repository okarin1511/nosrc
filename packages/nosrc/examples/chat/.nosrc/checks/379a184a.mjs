// When the current user is "Bob", the "Direct messages" list shows "Alice" and "Carol" and not "Bob".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  const people = page.getByRole('list', { name: 'People', exact: true });
  await expect(people.getByRole('button', { name: 'Alice', exact: true })).toBeVisible();
  await expect(people.getByRole('button', { name: 'Carol', exact: true })).toBeVisible();
  await expect(people.getByRole('button', { name: 'Bob', exact: true })).toHaveCount(0);
}
