// After the second tab sends "Lunch tomorrow" while the first tab has "lunch" typed in "Search messages", the first tab shows "Lunch tomorrow" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('searchbox', { name: 'Search messages', exact: true }).fill('lunch');
  await second.getByRole('textbox', { name: 'Message', exact: true }).fill('Lunch tomorrow');
  await second.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Lunch tomorrow', { exact: true })).toBeVisible({ timeout: 8000 });
}
