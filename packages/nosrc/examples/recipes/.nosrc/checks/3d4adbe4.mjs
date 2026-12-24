// Clicking "Unfavourite" on a favourited recipe changes the button back to "Favourite" and removes the "★" from the list.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await page.getByRole('button', { name: 'Favourite', exact: true }).click();
  await page.getByRole('button', { name: 'Unfavourite' }).click();
  await expect(page.getByRole('button', { name: 'Favourite', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Unfavourite' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Back to recipes' }).click();
  const list = page.getByRole('list', { name: 'Recipe list' });
  await expect(list.getByRole('listitem').filter({ hasText: 'Pancakes' })).toBeVisible();
  await expect(list.getByText('★')).toHaveCount(0);
};
