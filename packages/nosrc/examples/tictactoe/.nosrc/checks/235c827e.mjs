// After "Bob" (O) clicks the center square in the second tab, the first tab shows "O" in its center square and the status line "Alice's turn (X)" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  await page.getByRole('grid', { name: 'Board', exact: true }).getByRole('button').nth(0).click();
  await expect(second.getByRole('status')).toHaveText("Bob's turn (O)", { timeout: 8000 });
  await second.getByRole('grid', { name: 'Board', exact: true }).getByRole('button').nth(4).click();
  await expect(page.getByRole('grid', { name: 'Board', exact: true }).getByRole('button').nth(4)).toHaveText('O', { timeout: 8000 });
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
};
