/**
 * Default color palette used when a dataset color is not provided.
 */
export const CHART_PALETTE = [
  '#3b82f6', // blue-500
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#8b5cf6', // violet-500
  '#06b6d4', // cyan-500
  '#f43f5e', // rose-500
  '#84cc16', // lime-500
] as const;

/**
 * Converts a hex color code to rgba format.
 * @param hex Hex color string in #RRGGBB format.
 * @param alpha Alpha channel value.
 * @returns RGBA color string.
 */
export const hexToRgba = (hex: string, alpha: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/**
 * Resolves an explicit color or falls back to palette by index.
 * @param color Optional dataset color.
 * @param index Dataset index.
 * @returns Resolved color string.
 */
export const resolveColor = (color: string | undefined, index: number): string =>
  color ?? CHART_PALETTE[index % CHART_PALETTE.length];
