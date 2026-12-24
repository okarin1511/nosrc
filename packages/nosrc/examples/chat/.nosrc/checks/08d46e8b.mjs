// After sending "Hello team" and reloading the page, "Hello team" is still shown in "general".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText('Hello team')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'general', level: 1 })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Hello team')).toBeVisible();
}
