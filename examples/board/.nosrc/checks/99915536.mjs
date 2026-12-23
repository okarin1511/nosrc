// Each column header shows how many cards it holds, for example "To do (2)"
export default async ({ page, expect }) => {
  await expect(page.getByRole('heading', { name: 'To do (0)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Doing (0)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Done (0)' })).toBeVisible();

  const input = page.getByRole('textbox', { name: 'New card' });
  await input.fill('First card');
  await input.press('Enter');
  await expect(page.getByRole('heading', { name: 'To do (1)' })).toBeVisible();

  await input.fill('Second card');
  await input.press('Enter');
  await expect(page.getByRole('heading', { name: 'To do (2)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Doing (0)' })).toBeVisible();

  await page.getByRole('button', { name: 'Move right' }).first().click();
  await expect(page.getByRole('heading', { name: 'To do (1)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Doing (1)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Done (0)' })).toBeVisible();
}
