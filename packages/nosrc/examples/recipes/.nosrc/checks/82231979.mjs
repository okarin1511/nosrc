// Choosing "All" in the "Category" filter shows every recipe.
export default async ({ page, expect }) => {
  const cat = page.getByRole('combobox', { name: 'Category', exact: true });
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await cat.selectOption('Dinner');
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await cat.selectOption('All');
  await expect(list.getByRole('listitem')).toHaveCount(3);
  for (const n of ['Pancakes', 'Greek Salad', 'Spaghetti Bolognese']) {
    await expect(list.getByRole('listitem').filter({ hasText: n })).toBeVisible();
  }
};
