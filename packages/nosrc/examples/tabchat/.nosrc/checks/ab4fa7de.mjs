// After the first tab adds the channel "design", the second tab's "Channels" list shows "design" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('textbox', { name: 'New channel', exact: true }).fill('design');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  await expect(second.getByRole('list', { name: 'Channels', exact: true }).getByRole('button', { name: 'design', exact: true })).toBeVisible({ timeout: 8000 });
}
