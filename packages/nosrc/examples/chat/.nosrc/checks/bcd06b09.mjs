// Typing "Hello" in the "Search" field after "Hello team" and "Goodbye" were sent shows "Hello team" in the "Search results" list and not "Goodbye".
export default async ({ page, expect }) => {
  for (const t of ['Hello team', 'Goodbye']) {
    await page.getByRole('textbox', { name: 'Message' }).fill(t);
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByRole('list', { name: 'Messages' })).toContainText(t);
  }
  await page.getByRole('searchbox', { name: 'Search' }).fill('Hello');
  const results = page.getByRole('list', { name: 'Search results' });
  await expect(results).toContainText('Hello team');
  await expect(results).not.toContainText('Goodbye');
}
