// After typing "random" in the "New channel" field and clicking "Add channel", the "Channels" list shows "general" and "random".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'New channel', exact: true }).fill('random');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  const list = page.getByRole('list', { name: 'Channels', exact: true });
  await expect(list.getByRole('button', { name: 'general', exact: true })).toBeVisible();
  await expect(list.getByRole('button', { name: 'random', exact: true })).toBeVisible();
}
