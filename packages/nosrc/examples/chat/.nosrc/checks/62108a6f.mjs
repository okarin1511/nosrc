// After clicking "New channel", typing "design" in the "Channel name" field and clicking "Create", the "Channels" list includes "design", it is selected and the heading reads "design".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'New channel', exact: true }).click();
  await page.getByRole('textbox', { name: 'Channel name', exact: true }).fill('design');
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Channels', exact: true }).getByRole('button', { name: 'design', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'design', level: 1 })).toBeVisible();
}
