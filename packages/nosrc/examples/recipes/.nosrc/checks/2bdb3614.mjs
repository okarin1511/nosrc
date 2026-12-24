// Typing "zzz" in the "Search recipes" field shows the message "No recipes match your search".
export default async ({ page, expect }) => {
  await page.getByRole('searchbox', { name: 'Search recipes', exact: true }).fill('zzz');
  await expect(page.getByText('No recipes match your search')).toBeVisible();
};
