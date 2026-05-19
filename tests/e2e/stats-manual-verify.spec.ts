// 수동 검증: 통계 화면 실시간 데이터 연결 (quickstart.md 시나리오)
// 실행: npx playwright test stats-manual-verify --headed
import { test, expect } from '@playwright/test';
import { makeTestEmail, cleanupTestUser } from './helpers/auth';

const PASSWORD = 'test1234!';

test.describe('통계 화면 실시간 데이터 수동 검증', () => {
  let email: string;

  test.beforeAll(() => {
    email = makeTestEmail();
  });

  test.afterAll(async () => {
    await cleanupTestUser();
  });

  test('시나리오 전체: 로그인 → 할 일 추가/완료 → 통계 확인', async ({ page }) => {
    // ── 1. 회원가입 ──────────────────────────────────────────────
    await page.goto('/');
    await page.fill('#login-email', email);
    await page.fill('#login-pw', PASSWORD);
    await page.getByRole('button', { name: '회원가입' }).click();
    await expect(page).toHaveURL(/\/main/, { timeout: 10_000 });

    // ── 2. 할 일 추가 (여러 카테고리) ────────────────────────────
    const addTask = async (title: string) => {
      const input = page.getByPlaceholder(/할 일|추가/i).first();
      await input.fill(title);
      await input.press('Enter');
      await page.waitForTimeout(500);
    };

    await addTask('디자인 작업 1');
    await addTask('디자인 작업 2');
    await addTask('개발 작업 1');
    await addTask('개발 작업 2');
    await addTask('개발 작업 3');
    await addTask('회의 준비');

    // 할 일 6개 확인
    await expect(page.locator('.row__check')).toHaveCount(6, { timeout: 5_000 });
    await page.screenshot({ path: '/tmp/verify-01-tasks-added.png' });

    // ── 3. 일부 완료 처리 (3개) ──────────────────────────────────
    const checks = page.locator('.row__check');
    await checks.nth(0).click(); await page.waitForTimeout(400);
    await checks.nth(1).click(); await page.waitForTimeout(400);
    await checks.nth(2).click(); await page.waitForTimeout(400);
    await page.screenshot({ path: '/tmp/verify-02-tasks-done.png' });

    // ── 4. 통계 화면 이동 ─────────────────────────────────────────
    await page.locator('.nav__item').filter({ hasText: '통계' }).click();
    await expect(page).toHaveURL(/\/stats/, { timeout: 5_000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: '/tmp/verify-03-stats-top.png' });
    await page.screenshot({ path: '/tmp/verify-04-stats-full.png', fullPage: true });

    // ── 5. 완료율 확인: 3/6 = 50% ────────────────────────────────
    const firstKpi = page.locator('.kpi').first();
    const rateText = await firstKpi.locator('.kpi__value').textContent();
    console.log('완료율 KPI:', rateText);
    expect(rateText).toContain('50');

    // ── 6. 완료한 할 일 수: 3개 ──────────────────────────────────
    const secondKpi = page.locator('.kpi').nth(1);
    const countText = await secondKpi.locator('.kpi__value').textContent();
    console.log('완료 수 KPI:', countText);
    expect(countText).toContain('3');

    // ── 7. 연속 달성 ──────────────────────────────────────────────
    const streakKpi = page.locator('.kpi').nth(2);
    const streakText = await streakKpi.locator('.kpi__value').textContent();
    console.log('연속 달성 KPI:', streakText);
    // 오늘 완료했으므로 streak >= 1
    const streakNum = parseInt(streakText ?? '0');
    expect(streakNum).toBeGreaterThanOrEqual(1);

    // ── 8. 카테고리별 진행률: 5개 행 ─────────────────────────────
    const catRows = page.locator('.cat-row');
    await expect(catRows).toHaveCount(5);
    console.log('카테고리 행 수: 5 ✓');

    // ── 9. 주간 차트: 7개 요일 ────────────────────────────────────
    const chartCols = page.locator('.chart__col');
    await expect(chartCols).toHaveCount(7);
    console.log('주간 차트 요일 수: 7 ✓');

    // ── 10. 히트맵: 140개 셀 (7×20) ─────────────────────────────
    const heatCells = page.locator('.streak__cell');
    await expect(heatCells).toHaveCount(140);
    console.log('히트맵 셀: 140 ✓');

    console.log('\n✅ 통계 화면 수동 검증 전체 통과');
  });
});
