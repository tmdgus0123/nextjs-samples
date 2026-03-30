/**
 * 개별 데이터셋 정의
 * - color: hex 색상 (#rrggbb). 미지정 시 팔레트에서 자동 할당
 * - fillAlpha: 0 이면 채우기 없음, 0.1~0.5 사이 값이면 색상 채우기
 * - borderDash: [4, 4] 같이 점선 패턴
 */
export type ChartDataset = {
  label: string;
  data: number[];
  color?: string;
  fillAlpha?: number;
  borderDash?: number[];
};

/**
 * Line / Bar / Area 차트 공통 props
 */
export type CommonChartProps = {
  title?: string;
  labels: string[];
  datasets: ChartDataset[];
  yAxisLabel?: string;
  xAxisLabel?: string;
  showLegend?: boolean;
  legendPosition?: 'top' | 'bottom' | 'left' | 'right';
  height?: number;
  gridColor?: string;
};

/**
 * Mixed(Bar + Line) 차트용 데이터셋
 * - chartType: 데이터셋 별 차트 타입
 * - yAxisId: 'left' | 'right' 이중 Y 축
 */
export type MixedDataset = ChartDataset & {
  chartType: 'bar' | 'line';
  yAxisId?: 'left' | 'right';
};

/**
 * Mixed 차트 props
 */
export type MixedChartProps = Omit<CommonChartProps, 'datasets'> & {
  datasets: MixedDataset[];
  leftAxisLabel?: string;
  rightAxisLabel?: string;
};
