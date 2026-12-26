// After adding the channel "random", the "New channel" field is empty.
export default async ({ page, expect }) => {
  const f = page.getByRole('textbox', { name: 'New channel', exact: true });
  await f.fill('random');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'random', exact: true })).toBeVisible();
  await expect(f).toHaveValue('');
}
