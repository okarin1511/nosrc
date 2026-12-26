// After sending "Lunch at noon" and "Meeting at three" in "general" and typing "lunch" in "Search messages", the message list shows "Lunch at noon" and not "Meeting at three".
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  const box = page.getByRole('textbox', { name: 'Message', exact: true });
  for (const t of ['Lunch at noon', 'Meeting at three']) {
    await box.fill(t);
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(msgs.getByText(t, { exact: true })).toBeVisible();
  }
  await page.getByRole('searchbox', { name: 'Search messages', exact: true }).fill('lunch');
  await expect(msgs.getByText('Lunch at noon', { exact: true })).toBeVisible();
  await expect(msgs.getByText('Meeting at three', { exact: true })).toHaveCount(0);
}
