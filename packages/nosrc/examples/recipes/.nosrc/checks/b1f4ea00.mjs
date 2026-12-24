// Clicking "Edit" on the "Pancakes" detail view opens the form with "Name" prefilled as "Pancakes".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Pancakes');
};
