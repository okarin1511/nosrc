// After pressing Enter in the "Message" field with the text "Quick one", the message "Quick one" appears in the list.
export default async ({ page, expect }) => {
  const box = page.getByRole('textbox', { name: 'Message' });
  await box.fill('Quick one');
  await box.press('Enter');
  await expect(page.getByRole('list', { name: 'Messages' }).getByText('Quick one')).toBeVisible();
}
