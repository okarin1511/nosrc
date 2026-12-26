// After sending "Hello team", the "Message" field is empty and "No messages yet" is no longer shown.
export default async ({ page, expect }) => {
  const m = page.getByRole('textbox', { name: 'Message', exact: true });
  await m.fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText('Hello team')).toBeVisible();
  await expect(m).toHaveValue('');
  await expect(page.getByText('No messages yet')).toHaveCount(0);
}
