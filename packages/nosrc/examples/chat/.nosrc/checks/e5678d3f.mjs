// Clearing the "Search" field hides the "Search results" list.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const search = page.getByRole('searchbox', { name: 'Search' });
  await search.fill('Hello');
  await expect(page.getByRole('list', { name: 'Search results' })).toBeVisible();
  await search.fill('');
  await expect(page.getByRole('list', { name: 'Search results' })).toHaveCount(0);
}
