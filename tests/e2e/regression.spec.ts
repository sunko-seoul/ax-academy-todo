import { test, expect } from '@playwright/test';
import { makeTestEmail, cleanupTestUser } from './helpers/auth';

/**
 * 회귀 테스트 스위트
 * 전체 사용자 흐름을 순서대로 검증합니다.
 * 실행: npm run test:regression
 */

const PASSWORD = 'regression-test-1234!';

test.describe('회귀 테스트 — 전체 사용자 흐름', () => {
  const email = makeTestEmail();

  test.afterAll(async () => {
    await cleanupTestUser();
  });

  test('1. 비로그인 상태에서 /main 접근 시 차단', async ({ page }) => {
    await page.goto('/main');
    await expect(page).toHaveURL('/', { timeout: 5_000 });
  });

  test('2. 회원가입 후 /main 진입', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '회원가입' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });
  });

  test('3. 할 일 추가 후 새로고침해도 유지', async ({ page }) => {
    // 로그인
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '로그인' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });

    // 할 일 추가
    const input = page.getByPlaceholder(/할 일|task|추가/i).first();
    await input.fill('회귀 테스트 할 일');
    await input.press('Enter');
    await expect(page.getByText('회귀 테스트 할 일')).toBeVisible({ timeout: 5_000 });

    // 새로고침 후 유지
    await page.reload();
    await expect(page.getByText('회귀 테스트 할 일')).toBeVisible({ timeout: 5_000 });
  });

  test('4. 로그아웃 후 /로 이동', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '로그인' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });

    await page.getByRole('button', { name: '로그아웃' }).click();
    await expect(page).toHaveURL('/', { timeout: 5_000 });
  });

  test('5. 로그아웃 후 /main 재접근 시 차단', async ({ page }) => {
    await page.goto('/main');
    await expect(page).toHaveURL('/', { timeout: 5_000 });
  });
});
