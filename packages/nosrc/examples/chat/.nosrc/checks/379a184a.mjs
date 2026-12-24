// When the current user is "Bob", the "Direct messages" list shows "Alice" and "Carol" and not "Bob".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Current user' }).selectOption('Bob');
  const people = page.getByRole('list', { name: 'People' });
  await expect(people.getByRole('button', { name: 'Alice' })).toBeVisible();
  await expect(people.getByRole('button', { name: 'Carol' })).toBeVisible();
  await expect(people.getByRole('button', { name: 'Bob' })).toHaveCount(0);
}
