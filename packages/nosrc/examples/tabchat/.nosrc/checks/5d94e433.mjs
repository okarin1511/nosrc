// After typing "Hello team" in the "Message" field and clicking "Send", the message list shows "Alice" and "Hello team".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const l = page.getByRole('list', { name: 'Messages', exact: true });
  await expect(l.getByText('Hello team')).toBeVisible();
  await expect(l.getByText('Alice')).toBeVisible();
}
