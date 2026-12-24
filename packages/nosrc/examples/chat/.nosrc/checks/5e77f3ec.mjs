// After a new channel "design" is created and the page is reloaded, "design" is still in the "Channels" list.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'New channel', exact: true }).click();
  await page.getByRole('textbox', { name: 'Channel name', exact: true }).fill('design');
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  const btn = page.getByRole('list', { name: 'Channels', exact: true }).getByRole('button', { name: 'design', exact: true });
  await expect(btn).toBeVisible();
  await page.reload();
  await expect(btn).toBeVisible();
}
