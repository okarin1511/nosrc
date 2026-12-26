// After the first tab deletes "Oops", the second tab no longer shows "Oops" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  const other = second.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Oops');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('Oops', { exact: true })).toBeVisible();
  await expect(other.getByText('Oops', { exact: true })).toBeVisible({ timeout: 8000 });
  await msgs.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(other.getByText('Oops', { exact: true })).toHaveCount(0, { timeout: 8000 });
}
