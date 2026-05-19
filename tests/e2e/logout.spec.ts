import { test, expect } from '@playwright/test';
import { makeTestEmail, cleanupTestUser } from './helpers/auth';

const PASSWORD = 'test1234!';

test.describe('로그아웃 (US3)', () => {
  const email = makeTestEmail();

  test.afterAll(async () => {
    await cleanupTestUser();
  });

  test('로그아웃 후 로그인 화면으로 이동', async ({ page }) => {
    // 회원가입
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '회원가입' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });

    // 로그아웃
    await page.getByRole('button', { name: '로그아웃' }).click();
    await expect(page).toHaveURL('/', { timeout: 5_000 });
  });

  test('로그아웃 후 /main 접근 시 /로 리다이렉트', async ({ page }) => {
    // 로그인
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '로그인' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });

    // 로그아웃
    await page.getByRole('button', { name: '로그아웃' }).click();
    await expect(page).toHaveURL('/', { timeout: 5_000 });

    // /main 재접근 시 차단
    await page.goto('/main');
    await expect(page).toHaveURL('/', { timeout: 5_000 });
  });
});
