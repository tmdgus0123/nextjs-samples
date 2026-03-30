// Sample task data — 1000 rows generated deterministically
// Edit this file (or swap in a JSON fetch) to change the grid's data source.

export type TaskStatus = 'Planned' | 'In Progress' | 'Blocked' | 'Done';

export type TaskRow = {
  id: string;
  owner: string;
  team: string;
  priority: number;
  status: TaskStatus;
  progress: number;
  updatedAt: string;
};

const OWNERS = [
  'Mina',
  'Jin',
  'Ari',
  'Leo',
  'Hana',
  'Sora',
  'Noah',
  'Yuna',
  'Theo',
  'Milo',
  'Ria',
  'Kai',
  'Zoe',
  'Eli',
  'Nora',
  'Sam',
  'Ruby',
  'Luke',
  'Iris',
  'Owen',
];

const TEAMS = ['Platform', 'Frontend', 'Data', 'Design', 'QA', 'Backend', 'DevOps', 'Security'];

const STATUSES: TaskStatus[] = ['Planned', 'In Progress', 'Blocked', 'Done'];

/**
 * Generates a deterministic pseudo-random number in [0, 1).
 * @param n Integer seed value.
 * @returns Pseudo-random decimal value.
 */
function h(n: number): number {
  let x = (n ^ (n >>> 16)) >>> 0;
  x = Math.imul(x, 0x45d9f3b) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return x / 0x100000000;
}

/**
 * Picks a deterministic item from an array using a seed value.
 * @param arr Source array.
 * @param seed Seed value in [0, 1).
 * @returns Selected item.
 */
function pick<T>(arr: T[], seed: number): T {
  return arr[Math.floor(seed * arr.length) % arr.length];
}

const BASE_DATE = new Date('2026-03-25');

/**
 * Returns an ISO date string offset from the base date.
 * @param days Number of days to subtract from base date.
 * @returns Date string in YYYY-MM-DD format.
 */
function offsetDate(days: number): string {
  const d = new Date(BASE_DATE);
  d.setDate(d.getDate() - days);
  return d.toISOString().substring(0, 10);
}

export const taskData: TaskRow[] = Array.from({ length: 1000 }, (_, i) => {
  const n = i + 1;
  const status = pick(STATUSES, h(n * 3));
  const progressSeed = h(n * 5);

  let progress: number;
  if (status === 'Done') progress = 100;
  else if (status === 'In Progress') progress = 30 + Math.floor(progressSeed * 60);
  else if (status === 'Blocked') progress = 20 + Math.floor(progressSeed * 50);
  else progress = Math.floor(progressSeed * 25);

  return {
    id: `T-${String(n).padStart(4, '0')}`,
    owner: pick(OWNERS, h(n * 7)),
    team: pick(TEAMS, h(n * 11)),
    priority: Math.floor(h(n * 13) * 4) + 1,
    status,
    progress,
    updatedAt: offsetDate(Math.floor(h(n * 17) * 60)),
  };
});
