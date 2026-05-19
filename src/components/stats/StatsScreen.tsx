'use client';

// Stats dashboard: KPI cards, weekly completion bars, category progress bars,
// 20-week activity heatmap, streak. All figures are computed from the user's
// live tasks via stats-selectors.ts pure functions.

import { useState } from 'react';
import { SideNav } from '@/components/shared/SideNav';
import { Icon } from '@/components/shared/Icon';
import { HEAT_COLORS } from '@/lib/stats-data';
import { useTasks } from '@/context/TasksProvider';
import { TODAY_KEY } from '@/lib/store/dates';
import {
  completionRate,
  completedCount,
  categoryStats,
  weeklyChart,
  activityHeatmap,
  currentStreak,
} from '@/lib/stats-selectors';

type Range = 'week' | 'month' | 'quarter' | 'year';

const RANGES: [Range, string][] = [
  ['week', '이번 주'],
  ['month', '이번 달'],
  ['quarter', '분기'],
  ['year', '연간'],
];

const DOW_LBL = ['월', '화', '수', '목', '금', '토', '일'];

export function StatsScreen() {
  const [range, setRange] = useState<Range>('week');
  const { tasks } = useTasks();

  // 앱의 "오늘" 기준: 주간 차트는 고정 TODAY_KEY, streak/heatmap은 실제 오늘
  const REAL_TODAY = new Date().toISOString().slice(0, 10);

  // --- Selectors ---
  const pct = completionRate(tasks);
  const doneCount = completedCount(tasks);
  const catStats = categoryStats(tasks);
  const week = weeklyChart(tasks, TODAY_KEY);
  const heatmap = activityHeatmap(tasks, REAL_TODAY);
  const streak = currentStreak(tasks, REAL_TODAY);

  // --- Weekly chart ---
  const weekMax = Math.max(...week.map((d) => d.total), 1);
  const weekTotalDone = week.reduce((s, d) => s + d.completed, 0);
  const weekTotalTasks = week.reduce((s, d) => s + d.total, 0);

  // Weekly chart date subtitle
  const weekStart = week[0]?.date ?? '';
  const weekEnd = week[6]?.date ?? '';

  // --- Category breakdown ---
  const maxCat = Math.max(...catStats.map((c) => c.total), 1);

  // --- Donut chart (category distribution of completed tasks) ---
  const donutData = catStats
    .filter((c) => c.done > 0)
    .map((c) => ({ name: c.name, color: c.color, value: c.done }));
  const donutTotal = donutData.reduce((s, d) => s + d.value, 0);
  const radius = 56;
  const cx = 70;
  const cy = 70;
  const stroke = 18;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;
  const arcs = donutTotal > 0
    ? donutData.map((d) => {
        const frac = d.value / donutTotal;
        const dash = frac * circumference;
        const gap = circumference - dash;
        const offset = -cumulative * circumference;
        cumulative += frac;
        return { ...d, dash, gap, offset };
      })
    : [];

  return (
    <div className="stats">
      <SideNav activeRoute="stats" />

      <section className="stats__main">
        <header className="stats__head">
          <h1 className="stats__title">통계</h1>
          <div className="stats__range">
            {RANGES.map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                className={range === id ? 'is-active' : ''}
                onClick={() => setRange(id)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </header>

        {/* KPI grid */}
        <div className="stats__grid">
          <div className="kpi">
            <div className="kpi__label">
              <Icon name="trend" size={12} /> 완료율
            </div>
            <div className="kpi__value">
              {pct}
              <span className="unit">%</span>
            </div>
            <div className="kpi__sub">
              전체 {tasks.length}개 중 {doneCount}개 완료
            </div>
          </div>
          <div className="kpi">
            <div className="kpi__label">
              <Icon name="check" size={12} /> 완료한 할 일
            </div>
            <div className="kpi__value">
              {doneCount}
              <span className="unit">개</span>
            </div>
            <div className="kpi__sub">
              {tasks.length}개 중 — 이번 주 {weekTotalDone}개
            </div>
          </div>
          <div className="kpi">
            <div className="kpi__label" style={{ color: '#d97500' }}>
              <Icon name="fire" size={12} fill="currentColor" strokeWidth={0} />{' '}
              연속 달성
            </div>
            <div className="kpi__value">
              {streak}<span className="unit">일</span>
            </div>
            <div className="kpi__sub">
              {streak > 0 ? `${streak}일 연속 달성 중` : '오늘 첫 완료를 해보세요'}
            </div>
          </div>
          <div className="kpi">
            <div className="kpi__label">
              <Icon name="zap" size={12} /> 이번 주 진행률
            </div>
            <div className="kpi__value" style={{ fontSize: 22 }}>
              {weekTotalDone}<span className="unit">/{weekTotalTasks}</span>
            </div>
            <div className="kpi__sub">이번 주 할 일 완료 현황</div>
          </div>
        </div>

        {/* Weekly chart + donut */}
        <div className="two-col">
          <div className="panel">
            <div className="panel__head">
              <div>
                <div className="panel__title">주간 완료 흐름</div>
                <div className="panel__sub" style={{ marginTop: 4 }}>
                  {weekStart} — {weekEnd}
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: 14,
                  font: '500 11px/1 var(--font-sans)',
                  color: 'var(--fg-muted)',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 2,
                      background: 'var(--color-accent)',
                    }}
                  />{' '}
                  완료
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 2,
                      background: 'var(--color-gray-200)',
                    }}
                  />{' '}
                  미완료
                </span>
              </div>
            </div>
            <div className="chart">
              {week.map((d, i) => {
                const hPct = (d.total / weekMax) * 100;
                const donePct =
                  d.total === 0 ? 0 : (d.completed / d.total) * 100;
                return (
                  <div key={i} className="chart__col">
                    <span
                      style={{
                        font: '600 11px/1 var(--font-sans)',
                        color: d.isToday
                          ? 'var(--color-accent)'
                          : 'var(--fg-muted)',
                      }}
                    >
                      {d.total === 0 ? '—' : `${d.completed}/${d.total}`}
                    </span>
                    <div
                      className="chart__bars"
                      style={{
                        height: `${hPct}%`,
                        alignSelf: 'stretch',
                        justifySelf: 'stretch',
                      }}
                    >
                      <div
                        className="chart__bar is-incomplete"
                        style={{ height: `${100 - donePct}%`, opacity: 0.55 }}
                      />
                      <div
                        className="chart__bar"
                        style={{ height: `${donePct}%` }}
                      />
                    </div>
                    <span
                      className={
                        'chart__label' + (d.isToday ? ' is-today' : '')
                      }
                    >
                      {d.dow}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">
              <div>
                <div className="panel__title">카테고리 분포</div>
                <div className="panel__sub" style={{ marginTop: 4 }}>
                  완료한 할 일 {donutTotal}건
                </div>
              </div>
            </div>

            <div className="donut" style={{ marginTop: 4 }}>
              <div className="donut__chart">
                <svg
                  width="140"
                  height="140"
                  viewBox="0 0 140 140"
                  style={{ transform: 'rotate(-90deg)' }}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill="none"
                    stroke="var(--bg-muted)"
                    strokeWidth={stroke}
                  />
                  {arcs.map((a, i) => (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r={radius}
                      fill="none"
                      stroke={a.color}
                      strokeWidth={stroke}
                      strokeDasharray={`${a.dash} ${a.gap}`}
                      strokeDashoffset={a.offset}
                    />
                  ))}
                </svg>
                <div className="donut__center">
                  <div className="donut__pct">{donutTotal}</div>
                  <div className="donut__lbl">완료한 할 일</div>
                </div>
              </div>
              <div className="donut__legend">
                {donutData.length > 0 ? (
                  donutData.map((d) => (
                    <div key={d.name} className="donut__legend-row">
                      <span
                        className="donut__legend-dot"
                        style={{ background: d.color }}
                      />
                      <span style={{ flex: 1, minWidth: 90 }}>{d.name}</span>
                      <span
                        className="muted"
                        style={{ font: '600 12px/1 var(--font-mono)' }}
                      >
                        {d.value}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="muted" style={{ fontSize: 12 }}>완료한 할 일이 없습니다</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Category breakdown + streak heatmap */}
        <div className="two-col">
          <div className="panel">
            <div className="panel__head">
              <div>
                <div className="panel__title">카테고리별 진행률</div>
                <div className="panel__sub" style={{ marginTop: 4 }}>
                  활성 할 일 기준
                </div>
              </div>
            </div>
            <div className="cats">
              {catStats.map((c) => {
                const pct = c.total ? (c.done / c.total) * 100 : 0;
                const wPct = (c.total / maxCat) * 100;
                return (
                  <div key={c.id} className="cat-row">
                    <div className="cat-row__top">
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 3,
                          background: c.color,
                        }}
                      />
                      <span className="cat-row__name">{c.name}</span>
                      <span className="cat-row__count">
                        {c.done} / {c.total}
                      </span>
                    </div>
                    <div className="cat-bar" style={{ width: `${wPct}%` }}>
                      <div
                        className="cat-bar__fill"
                        style={{ width: `${pct}%`, background: c.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">
              <div>
                <div className="panel__title">활동 히트맵</div>
                <div className="panel__sub" style={{ marginTop: 4 }}>
                  최근 20주
                </div>
              </div>
              <div className="streak__legend">
                적음
                {HEAT_COLORS.map((c, i) => (
                  <span
                    key={i}
                    className="streak__legend-cell"
                    style={{ background: c }}
                  />
                ))}
                많음
              </div>
            </div>

            <div className="streak">
              {heatmap.map((row, dow) => (
                <div
                  key={dow}
                  style={{ display: 'contents' }}
                >
                  <span className="streak__dow">
                    {dow % 2 === 0 ? DOW_LBL[dow] : ''}
                  </span>
                  <div className="streak__row">
                    {row.map((v, w) => (
                      <div
                        key={w}
                        className="streak__cell"
                        style={{
                          background: HEAT_COLORS[v],
                        }}
                        title={`${v > 0 ? `${v}단계 활동` : '활동 없음'}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
