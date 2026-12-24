// The "Summary" tab has a "Month" field where the person types a month such as "2026-03".
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Summary', exact: true }).click();
  const month = page.getByRole('textbox', { name: 'Month', exact: true });
  await expect(month).toBeVisible();
  await month.fill('2026-03');
  await expect(month).toHaveValue('2026-03');
}
