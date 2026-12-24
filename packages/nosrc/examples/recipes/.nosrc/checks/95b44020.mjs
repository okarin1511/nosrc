// After favouriting "Pancakes" and reloading the page, the "★" still shows next to "Pancakes".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await page.getByRole('button', { name: 'Favourite', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unfavourite' })).toBeVisible();
  await page.reload();
  const list = page.getByRole('list', { name: 'Recipe list' });
  if (!(await list.isVisible())) {
    await page.getByRole('link', { name: 'Recipes' }).click();
  }
  await expect(list.getByRole('listitem').filter({ hasText: 'Pancakes' }).getByText('★')).toBeVisible();
};
