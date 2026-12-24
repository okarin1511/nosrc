// On a fresh visit the "Shopping List" page shows the message "Nothing planned yet. Plan some meals to build your list.".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Shopping List' }).click();
  await expect(page.getByRole('heading', { name: 'Shopping List' })).toBeVisible();
  await expect(page.getByText('Nothing planned yet. Plan some meals to build your list.')).toBeVisible();
};
