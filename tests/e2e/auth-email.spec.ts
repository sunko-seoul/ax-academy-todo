import { test, expect } from '@playwright/test';
import { makeTestEmail, cleanupTestUser } from './helpers/auth';

const PASSWORD = 'test1234!';

test.describe('이메일/비밀번호 인증 (US1)', () => {
  let email: string;

  test.beforeEach(() => {
    email = makeTestEmail();
  });

  test.afterEach(async () => {
    await cleanupTestUser();
  });

  test('회원가입 성공 후 /main으로 이동', async ({ page }) => {
    await page.goto('/');

    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '회원가입' }).click();

    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });
  });

  test('로그인 성공 후 /main으로 이동', async ({ page }) => {
    // 먼저 회원가입
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '회원가입' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });

    // 로그아웃
    await page.getByRole('button', { name: '로그아웃' }).click();
    await expect(page).toHaveURL('/', { timeout: 5_000 });

    // 다시 로그인
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '로그인' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });
  });

  test('잘못된 비밀번호 입력 시 에러 메시지 표시', async ({ page }) => {
    // 먼저 회원가입
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '회원가입' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });

    // 로그아웃
    await page.getByRole('button', { name: '로그아웃' }).click();
    await expect(page).toHaveURL('/', { timeout: 5_000 });

    // 잘못된 비밀번호로 로그인
    await page.fill('#login-email', email);
    await page.fill('#login-pw', 'wrong-password');
    await page.getByRole('button', { name: '로그인' }).click();

    await expect(page.getByRole('alert')).toBeVisible({ timeout: 5_000 });
    await expect(page).toHaveURL('/');
  });
});
