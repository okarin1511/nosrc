// Clicking a recipe card "Pancakes" opens its detail view showing the heading "Pancakes", its ingredients and its instructions.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await expect(page.getByRole('heading', { name: 'Pancakes', exact: true })).toBeVisible();
  await expect(page.getByText(/ingredients/i).first()).toBeVisible();
  await expect(page.getByText(/instructions/i).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back to recipes', exact: true })).toBeVisible();
};
