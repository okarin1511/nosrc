// After "Alice" clicks "Leave" in the members panel of "general", the "Join" button is shown for "Alice" and "Alice" is no longer in the members list.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Members' }).click();
  const panel = page.getByRole('region', { name: 'Members panel' });
  await panel.getByRole('button', { name: 'Leave' }).click();
  await expect(panel.getByRole('button', { name: 'Join' })).toBeVisible();
  const members = panel.getByRole('list', { name: 'Channel members' });
  await expect(members.getByRole('listitem').filter({ hasText: 'Alice' })).toHaveCount(0);
}
