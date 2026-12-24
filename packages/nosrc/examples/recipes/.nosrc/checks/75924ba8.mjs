// After deleting all three sample recipes, the "Recipes" page shows the message "No recipes yet. Add your first recipe!".
export default async ({ page, expect }) => {
  page.on('dialog', (dialog) => dialog.accept());
  for (const name of ['Pancakes', 'Greek Salad', 'Spaghetti Bolognese']) {
    await page.getByRole('button', { name: new RegExp('^' + name) }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Recipes', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: new RegExp('^' + name) })).toHaveCount(0);
  }
  await expect(page.getByText('No recipes yet. Add your first recipe!')).toBeVisible();
};
