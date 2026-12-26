// After clearing the "Search messages" field, all messages of the selected channel are shown again.
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  const box = page.getByRole('textbox', { name: 'Message', exact: true });
  for (const t of ['Lunch at noon', 'Meeting at three']) {
    await box.fill(t);
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(msgs.getByText(t, { exact: true })).toBeVisible();
  }
  const search = page.getByRole('searchbox', { name: 'Search messages', exact: true });
  await search.fill('lunch');
  await expect(msgs.getByText('Meeting at three', { exact: true })).toHaveCount(0);
  await search.fill('');
  await expect(msgs.getByText('Lunch at noon', { exact: true })).toBeVisible();
  await expect(msgs.getByText('Meeting at three', { exact: true })).toBeVisible();
}
