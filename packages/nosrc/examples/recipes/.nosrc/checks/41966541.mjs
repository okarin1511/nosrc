// Clicking "Save recipe" with the "Name" field empty keeps the form open and shows the message "Name is required".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe' }).click();
  await page.getByRole('button', { name: 'Save recipe' }).click();
  await expect(page.getByText('Name is required')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save recipe' })).toBeVisible();
  await expect(page.getByLabel('Name')).toBeVisible();
};
