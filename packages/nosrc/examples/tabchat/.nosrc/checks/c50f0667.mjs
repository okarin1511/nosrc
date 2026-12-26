// After the first tab edits "Helo" to "Hello", the second tab shows "Hello" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Helo');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('Helo', { exact: true })).toBeVisible();
  await expect(second.getByRole('list', { name: 'Messages', exact: true }).getByText('Helo', { exact: true })).toBeVisible({ timeout: 8000 });
  await msgs.getByRole('button', { name: 'Edit', exact: true }).click();
  await msgs.getByRole('textbox').fill('Hello');
  await msgs.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(second.getByRole('list', { name: 'Messages', exact: true }).getByText('Hello', { exact: true })).toBeVisible({ timeout: 8000 });
}
