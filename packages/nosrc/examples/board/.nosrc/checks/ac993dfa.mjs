// Each card has a "Move right" button that moves it to the next column; a card in "Done" has no "Move right" button
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'New card' }).fill('Write launch post');
  await page.getByRole('textbox', { name: 'New card' }).press('Enter');

  const todo = page.getByRole('region', { name: 'To do' });
  const doing = page.getByRole('region', { name: 'Doing' });
  const done = page.getByRole('region', { name: 'Done' });

  await expect(todo.getByText('Write launch post')).toBeVisible();

  await todo.getByRole('button', { name: 'Move right' }).click();
  await expect(doing.getByText('Write launch post')).toBeVisible();
  await expect(todo.getByText('Write launch post')).toHaveCount(0);

  await doing.getByRole('button', { name: 'Move right' }).click();
  await expect(done.getByText('Write launch post')).toBeVisible();
  await expect(doing.getByText('Write launch post')).toHaveCount(0);

  await expect(done.getByRole('button', { name: 'Move right' })).toHaveCount(0);
}
