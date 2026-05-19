import { test, expect } from '@playwright/test';
import { makeTestEmail, cleanupTestUser } from './helpers/auth';

const PASSWORD = 'test1234!';

test.describe('할 일 CRUD & 데이터 격리 (US5)', () => {
  const emailA = makeTestEmail();
  const emailB = makeTestEmail();

  // 계정 A 로그인 헬퍼
  async function loginAs(page: import('@playwright/test').Page, email: string, isNew = false) {
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: isNew ? '회원가입' : '로그인' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });
  }

  test.afterAll(async () => {
    await cleanupTestUser();
  });

  test('할 일 추가 후 새로고침해도 유지됨', async ({ page }) => {
    await loginAs(page, emailA, true);

    // 할 일 추가
    const input = page.getByPlaceholder(/할 일|task|추가/i).first();
    await input.fill('E2E 테스트 할 일');
    await input.press('Enter');

    await expect(page.getByText('E2E 테스트 할 일')).toBeVisible({ timeout: 5_000 });

    // 새로고침 후에도 유지
    await page.reload();
    await expect(page.getByText('E2E 테스트 할 일')).toBeVisible({ timeout: 5_000 });
  });

  test('계정 B에는 계정 A의 할 일이 보이지 않음 (데이터 격리)', async ({ page }) => {
    // 계정 B로 회원가입
    await loginAs(page, emailB, true);

    // 계정 A의 할 일이 보이지 않아야 함
    await expect(page.getByText('E2E 테스트 할 일')).not.toBeVisible({ timeout: 3_000 });

    // 계정 B 정리
    await cleanupTestUser();
  });

  test('계정 A 로그인 후 본인 할 일만 보임', async ({ page }) => {
    await loginAs(page, emailA);
    await expect(page.getByText('E2E 테스트 할 일')).toBeVisible({ timeout: 5_000 });

    // 정리
    await cleanupTestUser();
  });
});
