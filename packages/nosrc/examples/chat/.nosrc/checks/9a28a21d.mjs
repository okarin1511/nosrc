// After sending "Lunch?" to "Bob" as "Alice" and reloading the page, opening "Bob" still shows "Lunch?".
export default async ({ page, expect }) => {
  const people = page.getByRole('list', { name: 'People', exact: true });
  await people.getByRole('button', { name: 'Bob', exact: true }).click();
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Lunch?');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Lunch?')).toBeVisible();
  await page.reload();
  await people.getByRole('button', { name: 'Bob', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Lunch?')).toBeVisible();
}
