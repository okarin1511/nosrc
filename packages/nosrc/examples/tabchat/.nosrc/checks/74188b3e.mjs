// On a fresh visit the "Channels" heading is shown with one channel, "general", already selected, and the heading above the messages reads "general".
export default async ({ page, expect }) => {
  await expect(page.getByRole('heading', { name: 'Channels', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'general', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'general', exact: true })).toBeVisible();
}
