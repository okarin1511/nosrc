// Clicking "Clear week" asks "Clear the whole week?" and, after confirming, returns every slot to "Nothing planned".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  for (const [day, meal] of [['Monday', 'Breakfast'], ['Wednesday', 'Dinner']]) {
    await page.getByRole('region', { name: day }).getByRole('group', { name: meal }).getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  }
  await expect(page.getByText('Pancakes')).toHaveCount(2);
  let message = null;
  page.once('dialog', async (d) => {
    message = d.message();
    await d.accept();
  });
  await page.getByRole('button', { name: 'Clear week', exact: true }).click();
  await expect(page.getByText('Nothing planned')).toHaveCount(21);
  await expect(page.getByText('Pancakes')).toHaveCount(0);
  expect(message).toBe('Clear the whole week?');
};
