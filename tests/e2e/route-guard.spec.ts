import { test, expect } from '@playwright/test';
import { makeTestEmail, cleanupTestUser } from './helpers/auth';

const PASSWORD = 'test1234!';

test.describe('라우트 보호 (US2)', () => {
  test('비로그인 상태에서 /main 접근 시 /로 리다이렉트', async ({ page }) => {
    await page.goto('/main');
    await expect(page).toHaveURL('/', { timeout: 5_000 });
  });

  test('로그인 상태에서 / 접근 시 /main으로 리다이렉트', async ({ page }) => {
    const email = makeTestEmail();

    // 회원가입으로 로그인 상태 만들기
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '회원가입' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });

    // 로그인 상태에서 / 접근
    await page.goto('/');
    await expect(page).toHaveURL(/\/main/, { timeout: 5_000 });

    // 정리
    await cleanupTestUser();
  });
});
