// Clicking "Members" in "general" shows "Alice", "Bob" and "Carol" in the members panel on a fresh visit.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Members' }).click();
  const members = page.getByRole('region', { name: 'Members panel' }).getByRole('list', { name: 'Channel members' });
  await expect(members.getByRole('listitem')).toHaveCount(3);
  await expect(members.getByRole('listitem').filter({ hasText: 'Alice' })).toBeVisible();
  await expect(members.getByRole('listitem').filter({ hasText: 'Bob' })).toBeVisible();
  await expect(members.getByRole('listitem').filter({ hasText: 'Carol' })).toBeVisible();
}
