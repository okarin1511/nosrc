// The page shows three columns titled "To do", "Doing" and "Done"
export default async ({ page, expect }) => {
  await expect(page.getByRole('region', { name: 'To do' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Doing' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Done' })).toBeVisible()
  await expect(page.getByRole('heading', { name: /^To do/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /^Doing/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /^Done/ })).toBeVisible()
}
