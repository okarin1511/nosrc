// Typing "Write launch post" into the "New card" field and pressing Enter adds a card with that text to "To do"
export default async ({ page, expect }) => {
  const field = page.getByRole('textbox', { name: 'New card' });
  await field.fill('Write launch post');
  await field.press('Enter');
  const todo = page.getByRole('region', { name: 'To do' });
  await expect(todo.getByText('Write launch post')).toBeVisible();
}
