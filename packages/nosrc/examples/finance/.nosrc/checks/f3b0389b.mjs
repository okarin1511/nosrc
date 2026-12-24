// Each transaction row has a "Delete" button, and clicking it removes that row from the list.
export default async ({ page, expect }) => {
  const add = async (desc, amt) => {
    await page.getByRole('textbox', { name: 'Description' }).fill(desc);
    await page.getByRole('textbox', { name: 'Amount' }).fill(amt);
    await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-05');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
  };
  await add('Coffee', '4.50');
  await add('Lunch', '12');
  const list = page.getByRole('region', { name: 'Transactions' }).getByRole('listitem');
  await expect(list).toHaveCount(2);
  const coffee = list.filter({ hasText: 'Coffee' });
  await expect(coffee.getByRole('button', { name: 'Delete' })).toBeVisible();
  await coffee.getByRole('button', { name: 'Delete' }).click();
  await expect(list.filter({ hasText: 'Coffee' })).toHaveCount(0);
  await expect(list).toHaveCount(1);
  await expect(list.filter({ hasText: 'Lunch' })).toHaveCount(1);
}
