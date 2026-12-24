// After sending "Lunch?" to "Bob" as "Alice" and reloading the page, opening "Bob" still shows "Lunch?".
export default async ({ page, expect }) => {
  const people = page.getByRole('list', { name: 'People' });
  await people.getByRole('button', { name: 'Bob' }).click();
  await page.getByRole('textbox', { name: 'Message' }).fill('Lunch?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('list', { name: 'Messages' }).getByText('Lunch?')).toBeVisible();
  await page.reload();
  await people.getByRole('button', { name: 'Bob' }).click();
  await expect(page.getByRole('list', { name: 'Messages' }).getByText('Lunch?')).toBeVisible();
}
