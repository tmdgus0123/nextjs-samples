'use client';

import '@/lib/chartSetup';
import { Chart } from 'react-chartjs-2';
import type { ChartData, ChartOptions } from 'chart.js';
import type { MixedChartProps } from './types';
import { hexToRgba, resolveColor } from './chartUtils';

/**
 * Renders a mixed chart (bar + line) with dual Y axes.
 * @param props Mixed chart props.
 * @param props.title Optional chart title.
 * @param props.labels X-axis labels.
 * @param props.datasets Mixed dataset collection.
 * @param props.showLegend Whether to display legend.
 * @param props.legendPosition Legend placement.
 * @param props.height Chart container height.
 * @param props.gridColor Grid line color.
 * @param props.leftAxisLabel Left Y-axis label.
 * @param props.rightAxisLabel Right Y-axis label.
 * @returns Mixed chart component.
 */
const MixedChart = ({
  title,
  labels,
  datasets,
  showLegend = true,
  legendPosition = 'top',
  height = 300,
  gridColor = 'rgba(0,0,0,0.05)',
  leftAxisLabel,
  rightAxisLabel,
}: MixedChartProps) => {
  const chartData: ChartData<'bar'> = {
    labels,
    datasets: datasets.map((ds, i) => {
      const color = resolveColor(ds.color, i);
      const isBar = ds.chartType === 'bar';
      return {
        // chart.js 는 데이터셋 레벨 type 오버라이드를 지원합니다.
        type: ds.chartType,
        label: ds.label,
        data: ds.data,
        backgroundColor: isBar ? hexToRgba(color, 0.65) : hexToRgba(color, ds.fillAlpha ?? 0),
        borderColor: color,
        borderWidth: isBar ? 1 : 2,
        borderRadius: isBar ? 4 : 0,
        fill: !isBar && (ds.fillAlpha ?? 0) > 0,
        tension: isBar ? 0 : 0.3,
        pointRadius: isBar ? 0 : 3,
        pointHoverRadius: isBar ? 0 : 5,
        yAxisID: ds.yAxisId === 'right' ? 'y-right' : 'y-left',
        borderDash: ds.borderDash,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any;
    }),
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: showLegend, position: legendPosition },
      title: { display: !!title, text: title, font: { size: 14 } },
    },
    scales: {
      x: {
        grid: { color: gridColor },
        ticks: { maxTicksLimit: 8 },
      },
      'y-left': {
        type: 'linear',
        position: 'left',
        grid: { color: gridColor },
        title: { display: !!leftAxisLabel, text: leftAxisLabel },
      },
      'y-right': {
        type: 'linear',
        position: 'right',
        grid: { drawOnChartArea: false },
        title: { display: !!rightAxisLabel, text: rightAxisLabel },
        min: 0,
        max: 100,
      },
    },
  };

  return (
    <div style={{ height }}>
      <Chart type="bar" data={chartData} options={options} />
    </div>
  );
};

export default MixedChart;
