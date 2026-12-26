// After sending "First" and then "Second", the message list shows "First" above "Second".
export default async ({ page, expect }) => {
  const m = page.getByRole('textbox', { name: 'Message', exact: true });
  for (const t of ['First', 'Second']) {
    await m.fill(t);
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByText(t, { exact: true })).toBeVisible();
  }
  const a = await page.getByText('First', { exact: true }).boundingBox();
  const b = await page.getByText('Second', { exact: true }).boundingBox();
  expect(a.y).toBeLessThan(b.y);
}
