// After adding a card and reloading the page, the card is still there
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'New card' }).fill('Write launch post');
  await page.getByRole('textbox', { name: 'New card' }).press('Enter');
  await expect(page.getByText('Write launch post')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Write launch post')).toBeVisible();
}
