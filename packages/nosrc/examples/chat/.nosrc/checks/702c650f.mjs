// After sending "Only in general" in "general" and then clicking "random" in the "Channels" list, the heading reads "random", "Only in general" is not shown and "No messages yet" is shown.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Only in general');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText('Only in general')).toBeVisible();
  await page.getByRole('list', { name: 'Channels' }).getByRole('button', { name: 'random' }).click();
  await expect(page.getByRole('heading', { name: 'random', level: 1 })).toBeVisible();
  await expect(page.getByText('Only in general')).toHaveCount(0);
  await expect(page.getByText('No messages yet')).toBeVisible();
}
