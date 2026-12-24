// After sending "Only in general" in "general" and then clicking "random" in the "Channels" list, the heading reads "random", "Only in general" is not shown and "No messages yet" is shown.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Only in general');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText('Only in general')).toBeVisible();
  await page.getByRole('list', { name: 'Channels', exact: true }).getByRole('button', { name: 'random', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'random', level: 1 })).toBeVisible();
  await expect(page.getByText('Only in general')).toHaveCount(0);
  await expect(page.getByText('No messages yet')).toBeVisible();
}
