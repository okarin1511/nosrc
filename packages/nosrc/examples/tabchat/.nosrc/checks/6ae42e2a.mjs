// After the second tab sends "A" and "B" in "general" while the first tab has "random" selected, the "general" entry shows an unread count of "2".
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const list = page.getByRole('list', { name: 'Channels', exact: true });
  await page.getByRole('textbox', { name: 'New channel', exact: true }).fill('random');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'random', exact: true })).toBeVisible();
  const msgs = second.getByRole('list', { name: 'Messages', exact: true });
  for (const t of ['A', 'B']) {
    await second.getByRole('textbox', { name: 'Message', exact: true }).fill(t);
    await second.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(msgs.getByText(t, { exact: true })).toBeVisible();
  }
  await expect(list.getByRole('listitem').filter({ hasText: 'general' })).toContainText('2', { timeout: 8000 });
}
