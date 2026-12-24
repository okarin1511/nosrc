// Clicking "Unfavourite" on a favourited recipe changes the button back to "Favourite" and removes the "★" from the list.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await page.getByRole('button', { name: 'Favourite', exact: true }).click();
  await page.getByRole('button', { name: 'Unfavourite', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Favourite', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Unfavourite', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Back to recipes', exact: true }).click();
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await expect(list.getByRole('listitem').filter({ hasText: 'Pancakes' })).toBeVisible();
  await expect(list.getByText('★')).toHaveCount(0);
};
