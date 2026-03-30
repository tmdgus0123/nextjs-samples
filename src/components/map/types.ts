export type PolygonData = {
  name: string;
  description?: string;
  // geometry expressed as extents and center (cartesian units)
  // Accept either number or numeric string for flexibility
  XMin: number | string;
  XMax: number | string;
  YMin: number | string;
  YMax: number | string;
  XCenter: number | string;
  YCenter: number | string;
  dashed?: boolean;
  progress?: number | string; // 0 to 100, may be string
  // color: can be a status key (ing/delay/none/done) or a hex color string like '#1E90FF'
  color?: string;
};
