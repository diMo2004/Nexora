import { expect, test } from '@playwright/test';

test('visitor can switch between sign-in and account creation', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: /every opportunity/i }),
  ).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Password')).toHaveAttribute('minlength', '12');

  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(
    page.getByRole('button', { name: 'Create private workspace' }),
  ).toBeVisible();
  await expect(page.getByLabel('Password')).toHaveAttribute(
    'autocomplete',
    'new-password',
  );
});
