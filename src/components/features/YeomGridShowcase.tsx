'use client';

import { useMemo } from 'react';
import CustomDataGrid from '@/components/grid/CustomDataGrid';
import type { GridColumn } from '@/components/grid/CustomDataGrid';
import PageHero from '@/components/ui/PageHero';
import { taskData } from '@/data/tasks';
import type { TaskRow } from '@/data/tasks';
import { Table } from 'lucide-react';

/**
 * Renders the YeomGrid feature showcase with sample task data.
 * @returns Data grid demo section and controls.
 */
const YeomGridShowcase = () => {
  const data = taskData;
  const columns = useMemo<GridColumn<TaskRow>[]>(
    () => [
      { key: 'id', header: 'Task ID', width: 130 },
      { key: 'owner', header: '담당자', width: 120, filterVariant: 'multi' },
      { key: 'team', header: '부서', width: '*' },
      { key: 'priority', header: '순번', width: 110, align: 'right' },
      {
        key: 'status',
        header: '상태',
        width: 150,
        filterVariant: 'multi',
        render: (value) => {
          const status = String(value);
          const colorMap: Record<string, string> = {
            Planned: 'bg-slate-100 text-slate-600',
            'In Progress': 'bg-sky-100 text-sky-700',
            Blocked: 'bg-rose-100 text-rose-700',
            Done: 'bg-emerald-100 text-emerald-700',
          };
          return (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${colorMap[status] ?? 'bg-slate-100 text-slate-600'}`}
            >
              {status}
            </span>
          );
        },
      },
      {
        key: 'progress',
        header: '진행률',
        width: 150,
        align: 'right',
        render: (value) => `${value}%`,
      },
      { key: 'updatedAt', header: '수정일', width: 130 },
    ],
    [],
  );

  return (
    <div className="flex h-full flex-col gap-4">
      <PageHero
        badgeIcon={<Table size={16} />}
        badgeText="Custom Grid Playground"
        title="YeomGrid"
        description="페이지네이션, 행 선택, 정렬, 크기 조정, 텍스트 및 다중 선택 필터 기능을 갖춘 사용자 지정 데이터 그리드입니다."
      />

      <CustomDataGrid<TaskRow>
        title="Data Grid - Task List"
        data={data}
        columns={columns}
        rowKey={(row) => row.id}
        emptyMessage="조회된 데이터가 없습니다."
        isSelector={true}
        pagination={true}
        initialPageSize={10}
        pageSizeOptions={[10, 50, 100, 200, 500]}
        className="flex-1 min-h-0"
        onSelectionChange={(selectedRows) => {
          // console.log('선택된 행:', selectedRows);
        }}
      />
    </div>
  );
};

export default YeomGridShowcase;
