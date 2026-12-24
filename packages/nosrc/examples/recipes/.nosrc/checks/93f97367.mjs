// Clearing the "Search recipes" field after a search shows all recipes again.
export default async ({ page, expect }) => {
  const search = page.getByRole('searchbox', { name: 'Search recipes', exact: true });
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await search.fill('spag');
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await search.fill('');
  await expect(list.getByRole('listitem')).toHaveCount(3);
  for (const n of ['Pancakes', 'Greek Salad', 'Spaghetti Bolognese']) {
    await expect(list.getByRole('listitem').filter({ hasText: n })).toBeVisible();
  }
};
