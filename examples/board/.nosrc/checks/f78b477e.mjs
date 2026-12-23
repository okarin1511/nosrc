// Pressing Enter with an empty "New card" field adds nothing
export default async ({ page, expect }) => {
  const input = page.getByRole('textbox', { name: 'New card' });
  await input.click();
  await input.press('Enter');
  await expect(page.getByRole('heading', { name: 'To do (0)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Doing (0)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Done (0)' })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(0);
}
