// On a fresh visit the "Playing as" switcher shows "Alice", the board has nine empty squares, the status line shows "Waiting for players", and the "Scoreboard" shows "Alice: 0", "Bob: 0", "Carol: 0" and "Draws: 0".
export default async ({ page, expect }) => {
  await expect(page.getByRole('combobox', { name: 'Playing as', exact: true })).toHaveValue('Alice');
  const squares = page.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  await expect(squares).toHaveCount(9);
  for (let i = 0; i < 9; i++) await expect(squares.nth(i)).toHaveText('');
  await expect(page.getByRole('status')).toHaveText('Waiting for players');
  const board = page.getByRole('list', { name: 'Scoreboard', exact: true });
  await expect(board.getByText('Alice: 0', { exact: true })).toBeVisible();
  await expect(board.getByText('Bob: 0', { exact: true })).toBeVisible();
  await expect(board.getByText('Carol: 0', { exact: true })).toBeVisible();
  await expect(board.getByText('Draws: 0', { exact: true })).toBeVisible();
};
