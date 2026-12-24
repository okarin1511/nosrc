// Typing "spag" in the "Search recipes" field leaves only "Spaghetti Bolognese" in the list.
export default async ({ page, expect }) => {
  await page.getByRole('searchbox', { name: 'Search recipes', exact: true }).fill('spag');
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByRole('listitem').filter({ hasText: 'Spaghetti Bolognese' })).toBeVisible();
};
