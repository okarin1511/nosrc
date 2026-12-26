// After the second tab sends "Mockups" in "design", clicking "design" in the first tab shows "Mockups" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('textbox', { name: 'New channel', exact: true }).fill('design');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  const s = second.getByRole('list', { name: 'Channels', exact: true }).getByRole('button', { name: 'design', exact: true });
  await expect(s).toBeVisible({ timeout: 8000 });
  await s.click();
  await second.getByRole('textbox', { name: 'Message', exact: true }).fill('Mockups');
  await second.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(second.getByRole('list', { name: 'Messages', exact: true }).getByText('Mockups')).toBeVisible();
  await page.getByRole('list', { name: 'Channels', exact: true }).getByRole('button', { name: 'design', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Mockups')).toBeVisible({ timeout: 8000 });
}
