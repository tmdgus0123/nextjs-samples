'use client';

import { useMemo } from 'react';
import { BarChart2, LineChart as LineIcon, Layers, GitMerge, ChartLine } from 'lucide-react';
import AreaChart from '@/components/charts/AreaChart';
import BarChart from '@/components/charts/BarChart';
import LineChart from '@/components/charts/LineChart';
import MixedChart from '@/components/charts/MixedChart';
import PageHero from '@/components/ui/PageHero';

/**
 * Generates monthly labels in YYYY-MM format.
 * @param count Number of labels to generate.
 * @returns Monthly label array.
 */
const getMonthlyLabels = (count: number): string[] => {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
};

/**
 * Generates daily labels in MM/DD format.
 * @param count Number of labels to generate.
 * @returns Daily label array.
 */
const getDailyLabels = (count: number): string[] => {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getTime() - (count - 1 - i) * 86_400_000);
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
  });
};

/**
 * Generates weekly labels in MM/DD format.
 * @param count Number of labels to generate.
 * @returns Weekly label array.
 */
const getWeeklyLabels = (count: number): string[] => {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getTime() - (count - 1 - i) * 7 * 86_400_000);
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
  });
};

/**
 * Returns a deterministic pseudo-random value from a numeric seed.
 * @param seed Seed value.
 * @returns Pseudo-random decimal value.
 */
const seeded = (seed: number) => Math.abs(Math.sin(seed * 9.7 + 1.3));

type ChartCardProps = {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

/**
 * Renders a consistent chart card shell.
 * @param props Chart card props.
 * @param props.icon Icon element for the card header.
 * @param props.title Card title text.
 * @param props.subtitle Card subtitle text.
 * @param props.children Chart component content.
 * @returns Styled card wrapper.
 */
const ChartCard = ({ icon, title, subtitle, children }: ChartCardProps) => (
  <article className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
      </div>
      <div className="rounded-2xl bg-slate-50 p-2.5 text-slate-500">{icon}</div>
    </div>
    {children}
  </article>
);

/**
 * Renders the Chart.js showcase with multiple chart types.
 * @returns Chart demo layout with line, bar, area, and mixed charts.
 */
const ChartJsShowcase = () => {
  // 1. Line Chart — 월별 매출 추이 (2개 연도 비교)
  const lineSalesData = useMemo(
    () => ({
      labels: getMonthlyLabels(12),
      datasets: [
        {
          label: '2025년 매출 (만원)',
          data: Array.from({ length: 12 }, (_, i) => Math.round(3000 + seeded(i + 1) * 2500)),
          color: '#3b82f6',
        },
        {
          label: '2024년 매출 (만원)',
          data: Array.from({ length: 12 }, (_, i) => Math.round(2200 + seeded(i + 20) * 1800)),
          color: '#94a3b8',
          borderDash: [5, 4],
        },
      ],
    }),
    [],
  );

  // 2. Bar Chart — 월별 방문자 비교 (신규 vs 재방문)
  const barVisitorData = useMemo(
    () => ({
      labels: getMonthlyLabels(12),
      datasets: [
        {
          label: '신규 방문자',
          data: Array.from({ length: 12 }, (_, i) => Math.round(800 + seeded(i + 5) * 700)),
          color: '#10b981',
        },
        {
          label: '재방문자',
          data: Array.from({ length: 12 }, (_, i) => Math.round(400 + seeded(i + 15) * 500)),
          color: '#f59e0b',
        },
      ],
    }),
    [],
  );

  // 3. Area Chart — 일별 세션 (웹 vs 모바일, 30일)
  const areaDailyData = useMemo(
    () => ({
      labels: getDailyLabels(30),
      datasets: [
        {
          label: '웹 세션',
          data: Array.from({ length: 30 }, (_, i) => Math.round(500 + seeded(i + 100) * 450)),
          color: '#8b5cf6',
          fillAlpha: 0.35,
        },
        {
          label: '모바일 세션',
          data: Array.from({ length: 30 }, (_, i) => Math.round(700 + seeded(i + 200) * 550)),
          color: '#06b6d4',
          fillAlpha: 0.25,
        },
      ],
    }),
    [],
  );

  // 4. Mixed Chart — 주차별 계획 vs 실적(Bar) + 누적 진도율(Line, 이중 Y축)
  const mixedPlanData = useMemo(() => {
    const weeks = 13;
    const labels = getWeeklyLabels(weeks);
    const planned = Array.from({ length: weeks }, (_, i) => Math.round(3 + seeded(i + 30) * 7));
    const actual = planned.map((p, i) =>
      Math.max(0, Math.min(10, p + Math.round((seeded(i + 50) - 0.5) * 4))),
    );

    const totalPossible = weeks * 10;
    let sumP = 0;
    let sumA = 0;
    const cumPlanned = planned.map((p) => {
      sumP += p;
      return Math.round((sumP / totalPossible) * 100);
    });
    const cumActual = actual.map((a) => {
      sumA += a;
      return Math.round((sumA / totalPossible) * 100);
    });

    return {
      labels,
      datasets: [
        {
          label: '계획 진행률',
          data: planned,
          color: '#3b82f6',
          chartType: 'bar' as const,
          yAxisId: 'left' as const,
        },
        {
          label: '실제 진행률',
          data: actual,
          color: '#ef4444',
          chartType: 'bar' as const,
          yAxisId: 'left' as const,
        },
        {
          label: '계획 누적 (%)',
          data: cumPlanned,
          color: '#3b82f6',
          chartType: 'line' as const,
          yAxisId: 'right' as const,
          borderDash: [5, 4],
        },
        {
          label: '실제 누적 (%)',
          data: cumActual,
          color: '#ef4444',
          chartType: 'line' as const,
          yAxisId: 'right' as const,
        },
      ],
    };
  }, []);

  return (
    <section className="space-y-6">
      {/* 헤더 */}
      <PageHero
        badgeIcon={<ChartLine size={16} />}
        badgeText="Chart.js Playground"
        title="Chart.js Demo"
        description={
          <>
            react-chartjs-2 기반 4가지 차트 샘플입니다. X 축은 날짜, Y 축은 데이터로 구성하며 각
            컴포넌트는 데이터 · 색상 · 레이블 · 범례를 Props 로 커스터마이징할 수 있습니다.
          </>
        }
      />

      {/* 2 × 2 차트 그리드 */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* ① Line Chart */}
        <ChartCard
          icon={<LineIcon className="h-5 w-5" />}
          title="월별 매출 추이"
          subtitle="Line Chart — 연도 비교 · borderDash 시연"
        >
          <LineChart
            labels={lineSalesData.labels}
            datasets={lineSalesData.datasets}
            yAxisLabel="매출 (만원)"
            height={280}
          />
        </ChartCard>

        {/* ② Bar Chart */}
        <ChartCard
          icon={<BarChart2 className="h-5 w-5" />}
          title="월별 방문자 현황"
          subtitle="Bar Chart — 그룹 막대 · 신규 vs 재방문"
        >
          <BarChart
            labels={barVisitorData.labels}
            datasets={barVisitorData.datasets}
            yAxisLabel="방문자 수"
            height={280}
          />
        </ChartCard>

        {/* ③ Area Chart */}
        <ChartCard
          icon={<Layers className="h-5 w-5" />}
          title="일별 세션 현황"
          subtitle="Area Chart — 30일 · 웹 vs 모바일"
        >
          <AreaChart
            labels={areaDailyData.labels}
            datasets={areaDailyData.datasets}
            yAxisLabel="세션 수"
            height={280}
          />
        </ChartCard>

        {/* ④ Mixed Chart */}
        <ChartCard
          icon={<GitMerge className="h-5 w-5" />}
          title="주차별 계획 vs 실적"
          subtitle="Mixed Chart — Bar + Line · 이중 Y 축"
        >
          <MixedChart
            labels={mixedPlanData.labels}
            datasets={mixedPlanData.datasets}
            leftAxisLabel="주간 진행률"
            rightAxisLabel="누적 진도율 (%)"
            height={280}
          />
        </ChartCard>
      </div>
    </section>
  );
};

export default ChartJsShowcase;
