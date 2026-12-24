// Typing "zzzz" in the "Search" field shows the text "No results".
export default async ({ page, expect }) => {
  await page.getByRole('searchbox', { name: 'Search', exact: true }).fill('zzzz');
  await expect(page.getByText('No results')).toBeVisible();
}
