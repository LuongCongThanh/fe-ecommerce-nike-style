import { expect, test } from '@playwright/test';

test.describe('Homepage smoke', () => {
  test('renders the opening, both ways in, and the footer', async ({ page }) => {
    await page.goto('/vi/home');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Khám phá may đo' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Mua hàng có sẵn' })).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
  });

  test('"Khám phá may đo" scrolls to the tailoring process with the keyboard', async ({ page }) => {
    await page.goto('/vi/home');

    await page.getByRole('link', { name: 'Khám phá may đo' }).focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/#tailoring-process$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Từ buổi tư vấn tới ngày nhận Bộ vest.' })).toBeInViewport();
  });

  test('"Mua hàng có sẵn" navigates to the product listing', async ({ page }) => {
    await page.goto('/vi/home');

    await page.getByRole('link', { name: 'Mua hàng có sẵn' }).click();
    await expect(page).toHaveURL(/\/products/);
  });

  test('header navigation reaches the product listing', async ({ page }) => {
    await page.goto('/vi/home');

    await page.getByRole('link', { name: 'Tất cả sản phẩm' }).first().click();
    await expect(page).toHaveURL(/\/products/);
  });
});
