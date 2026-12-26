// After the first tab sends "Saved", reloading the second tab still shows "Saved" in "general".
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Saved');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await second.reload();
  await expect(second.getByRole('list', { name: 'Messages', exact: true }).getByText('Saved')).toBeVisible({ timeout: 8000 });
}
