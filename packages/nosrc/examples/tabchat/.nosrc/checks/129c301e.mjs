// After "Alice" sends "Ping" in the first tab, the second tab shows "Ping" in "general" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Ping');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(second.getByRole('list', { name: 'Messages', exact: true }).getByText('Ping')).toBeVisible({ timeout: 8000 });
}
