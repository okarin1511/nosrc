// After clicking "Bob" under "Direct messages" as "Alice", the heading reads "Bob" and the text "No messages yet" is shown.
export default async ({ page, expect }) => {
  await page.getByRole('list', { name: 'People', exact: true }).getByRole('button', { name: 'Bob', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bob', exact: true })).toBeVisible();
  await expect(page.getByText('No messages yet')).toBeVisible();
}
