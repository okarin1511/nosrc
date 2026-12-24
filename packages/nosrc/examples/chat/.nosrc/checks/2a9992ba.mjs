// After sending "First" and then "Second" in "general", "First" appears above "Second".
export default async ({ page, expect }) => {
  const box = page.getByRole('textbox', { name: 'Message', exact: true });
  const list = page.getByRole('list', { name: 'Messages', exact: true });
  for (const t of ['First', 'Second']) {
    await box.fill(t);
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(list.getByText(t)).toBeVisible();
  }
  const a = await list.getByText('First').boundingBox();
  const b = await list.getByText('Second').boundingBox();
  expect(a.y).toBeLessThan(b.y);
}
