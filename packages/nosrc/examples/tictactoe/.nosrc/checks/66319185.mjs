// Before both players have joined, clicking a square does nothing and the squares stay empty.
export default async ({ page, expect }) => {
  const squares = page.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  await squares.nth(0).click();
  await squares.nth(4).click();
  for (let i = 0; i < 9; i++) await expect(squares.nth(i)).toHaveText('');
  await expect(page.getByRole('status')).toHaveText('Waiting for players');
};
