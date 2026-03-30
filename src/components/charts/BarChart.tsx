'use client';

import '@/lib/chartSetup';
import { Bar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import type { CommonChartProps } from './types';
import { hexToRgba, resolveColor } from './chartUtils';

type BarChartProps = CommonChartProps & {
  /** true 이면 데이터셋을 누적(stacked) 표현 */
  stacked?: boolean;
};

/**
 * Renders a bar chart based on shared chart props.
 * @param props Bar chart props.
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
 * @returns Bar chart component.
 */
const BarChart = ({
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
}: BarChartProps) => {
  const chartData = {
    labels,
    datasets: datasets.map((ds, i) => {
      const color = resolveColor(ds.color, i);
      return {
        label: ds.label,
        data: ds.data,
        backgroundColor: hexToRgba(color, 0.75),
        borderColor: color,
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false,
      };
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
        stacked,
        grid: { color: gridColor },
        title: { display: !!xAxisLabel, text: xAxisLabel },
        ticks: { maxTicksLimit: 8 },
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
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default BarChart;
