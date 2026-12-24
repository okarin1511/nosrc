// After sending "Hello team" and reloading the page, "Hello team" is still shown in "general".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText('Hello team')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'general', level: 1 })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Messages' }).getByText('Hello team')).toBeVisible();
}
