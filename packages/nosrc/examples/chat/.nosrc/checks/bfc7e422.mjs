// After clicking "Bob" under "Direct messages" as "Alice", the heading reads "Bob" and the text "No messages yet" is shown.
export default async ({ page, expect }) => {
  await page.getByRole('list', { name: 'People' }).getByRole('button', { name: 'Bob' }).click();
  await expect(page.getByRole('heading', { name: 'Bob' })).toBeVisible();
  await expect(page.getByText('No messages yet')).toBeVisible();
}
