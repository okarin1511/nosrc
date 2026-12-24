// Clearing the "Search" field hides the "Search results" list.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const search = page.getByRole('searchbox', { name: 'Search', exact: true });
  await search.fill('Hello');
  await expect(page.getByRole('list', { name: 'Search results', exact: true })).toBeVisible();
  await search.fill('');
  await expect(page.getByRole('list', { name: 'Search results', exact: true })).toHaveCount(0);
}
