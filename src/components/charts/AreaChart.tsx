'use client';

import '@/lib/chartSetup';
import { Line } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import type { CommonChartProps } from './types';
import { hexToRgba, resolveColor } from './chartUtils';

type AreaChartProps = CommonChartProps & {
  /** true 이면 데이터셋을 누적 면적으로 표현 */
  stacked?: boolean;
};

/**
 * Renders an area chart based on shared chart props.
 * @param props Area chart props.
 * @param props.title Optional chart title.
 * @param props.labels X-axis labels.
 * @param props.datasets Dataset collection.
 * @param props.yAxisLabel Optional Y-axis label.
 * @param props.xAxisLabel Optional X-axis label.
 * @param props.showLegend Whether to display legend.
 * @param props.legendPosition Legend placement.
 * @param props.height Chart container height.
 * @param props.gridColor Grid line color.
 * @param props.stacked Whether datasets are stacked.
 * @returns Area chart component.
 */
const AreaChart = ({
  title,
  labels,
  datasets,
  yAxisLabel,
  xAxisLabel,
  showLegend = true,
  legendPosition = 'top',
  height = 300,
  gridColor = 'rgba(0,0,0,0.05)',
  stacked = false,
}: AreaChartProps) => {
  const chartData = {
    labels,
    datasets: datasets.map((ds, i) => {
      const color = resolveColor(ds.color, i);
      const alpha = ds.fillAlpha ?? 0.35;
      return {
        label: ds.label,
        data: ds.data,
        borderColor: color,
        backgroundColor: hexToRgba(color, alpha),
        fill: stacked ? 'origin' : true,
        tension: 0.4,
        pointRadius: 2,
        pointHoverRadius: 5,
        borderDash: ds.borderDash,
      };
    }),
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: showLegend, position: legendPosition },
      title: { display: !!title, text: title, font: { size: 14 } },
    },
    scales: {
      x: {
        stacked,
        grid: { color: gridColor },
        title: { display: !!xAxisLabel, text: xAxisLabel },
        ticks: { maxTicksLimit: 10 },
      },
      y: {
        stacked,
        grid: { color: gridColor },
        title: { display: !!yAxisLabel, text: yAxisLabel },
      },
    },
  };

  return (
    <div style={{ height }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

export default AreaChart;
