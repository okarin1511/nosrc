// The "Playing as" switcher offers "Alice", "Bob" and "Carol", and choosing "Bob" makes the page show "Playing as Bob".
export default async ({ page, expect }) => {
  const sw = page.getByRole('combobox', { name: 'Playing as', exact: true });
  await expect(sw.getByRole('option', { name: 'Alice', exact: true })).toHaveCount(1);
  await expect(sw.getByRole('option', { name: 'Bob', exact: true })).toHaveCount(1);
  await expect(sw.getByRole('option', { name: 'Carol', exact: true })).toHaveCount(1);
  await sw.selectOption('Bob');
  await expect(page.getByText('Playing as Bob', { exact: true })).toBeVisible();
};
