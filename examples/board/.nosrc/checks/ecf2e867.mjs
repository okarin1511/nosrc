// Each card has a "Delete" button that removes it from the board
export default async ({ page, expect }) => {
  const field = page.getByRole('textbox', { name: 'New card' });
  await field.fill('Write launch post');
  await field.press('Enter');

  await expect(page.getByText('Write launch post')).toBeVisible();

  await page.getByRole('button', { name: 'Delete' }).click();

  await expect(page.getByText('Write launch post')).toHaveCount(0);
}
