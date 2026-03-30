'use client';

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowDown, ArrowUp, ArrowUpDown, Funnel, RotateCcw } from 'lucide-react';

type SortDirection = 'asc' | 'desc' | null;
type FilterVariant = 'none' | 'text' | 'multi';

export type GridColumn<T extends Record<string, unknown>> = {
  key: keyof T & string;
  header: string;
  placeholder?: string;
  width?: number | '*';
  minWidth?: number;
  sortable?: boolean;
  filterable?: boolean;
  filterVariant?: FilterVariant;
  align?: 'left' | 'center' | 'right';
  render?: (value: T[keyof T], row: T) => React.ReactNode;
};

interface CustomDataGridProps<T extends Record<string, unknown>> {
  title?: string;
  data: T[];
  columns: GridColumn<T>[];
  rowKey?: (row: T, index: number) => string;
  emptyMessage?: string;
  isSelector?: boolean;
  pagination?: boolean;
  initialPageSize?: number;
  pageSizeOptions?: number[];
  onSelectionChange?: (selectedRows: T[]) => void;
  className?: string;
}

const DEFAULT_COL_WIDTH = 160;
const DEFAULT_MIN_COL_WIDTH = 90;

interface GridRowProps<T extends Record<string, unknown>> {
  row: T;
  rowId: string;
  columns: GridColumn<T>[];
  isSelected: boolean;
  isSelector: boolean;
  onToggleRowSelection: (rowId: string, checked: boolean | 'indeterminate') => void;
}

const GridRowBase = <T extends Record<string, unknown>>({
  row,
  rowId,
  columns,
  isSelected,
  isSelector,
  onToggleRowSelection,
}: GridRowProps<T>) => {
  return (
    <tr className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70">
      {isSelector && (
        <td className="border-r border-slate-100 px-3 py-2 text-center">
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) => onToggleRowSelection(rowId, checked)}
            aria-label={`Select row ${rowId}`}
          />
        </td>
      )}
      {columns.map((col) => {
        const value = row[col.key];
        return (
          <td
            key={col.key}
            className="border-r border-slate-100 px-3 py-2 text-slate-700 last:border-r-0"
            style={{ textAlign: col.align ?? 'left' }}
          >
            {col.render ? col.render(value as T[keyof T], row) : String(value ?? '')}
          </td>
        );
      })}
    </tr>
  );
};

GridRowBase.displayName = 'GridRow';

const MemoizedGridRow = memo(GridRowBase);

const GridRow = MemoizedGridRow as <T extends Record<string, unknown>>(
  props: GridRowProps<T>,
) => React.ReactNode;

/**
 * Normalizes cell values into sortable primitives for mixed-type sorting.
 * @param value Raw cell value.
 * @returns Comparable value used by sort logic.
 */
const toComparableValue = (value: unknown) => {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  const asNumber = Number(value);
  if (!Number.isNaN(asNumber) && value !== '' && value !== null && value !== undefined) {
    return asNumber;
  }
  return String(value ?? '').toLowerCase();
};

interface MultiSelectDropdownProps {
  options: string[];
  selectedValues: string[];
  searchValue: string;
  onSearchChange: (value: string) => void;
  onChange: (values: string[]) => void;
  placeholder?: string;
  dropdownRootRef?: React.MutableRefObject<HTMLDivElement | null>;
}

/**
 * Searchable multi-select filter with a portaled dropdown to avoid clipping.
 * @param props Dropdown props.
 * @param props.options Available option list.
 * @param props.selectedValues Selected option values.
 * @param props.searchValue Current text query.
 * @param props.onSearchChange Callback for text query change.
 * @param props.onChange Callback for selection updates.
 * @param props.placeholder Optional input placeholder.
 * @returns Filter input and option dropdown.
 */
const MultiSelectDropdown = ({
  options,
  selectedValues,
  searchValue,
  onSearchChange,
  onChange,
  placeholder = 'Search / Select...',
  dropdownRootRef,
}: MultiSelectDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<CSSProperties>({});
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Track trigger position and render dropdown above/below depending on viewport space.
    const updatePosition = () => {
      const trigger = rootRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const preferredWidth = Math.max(rect.width, 176);
      const maxWidth = window.innerWidth - 12;
      const width = Math.min(preferredWidth, maxWidth);
      const left = Math.min(Math.max(6, rect.left), Math.max(6, window.innerWidth - width - 6));
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      const openUpward = spaceBelow < 220 && rect.top > 220;

      setDropdownStyle({
        position: 'fixed',
        left,
        width,
        zIndex: 9999,
        top: openUpward ? undefined : rect.bottom + 4,
        bottom: openUpward ? window.innerHeight - rect.top + 4 : undefined,
      });
    };

    updatePosition();

    const onOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      const inRoot = rootRef.current?.contains(target);
      const inDropdown = dropdownRef.current?.contains(target);
      if (!inRoot && !inDropdown) {
        setIsOpen(false);
      }
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', onOutsideClick);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', onOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!dropdownRootRef) return;
    dropdownRootRef.current = isOpen ? dropdownRef.current : null;
    return () => {
      dropdownRootRef.current = null;
    };
  }, [dropdownRootRef, isOpen]);

  /**
   * Toggles a single option while preserving current selection.
   * @param option Target option value.
   * @param checked Checked state from checkbox.
   */
  const toggleOption = (option: string, checked: boolean | 'indeterminate') => {
    const next = new Set(selectedValues);
    if (checked === true) {
      next.add(option);
    } else {
      next.delete(option);
    }
    onChange(Array.from(next));
  };

  const clearAll = () => onChange([]);

  // Apply text query to option list inside the dropdown.
  const filteredOptions = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return options;
    return options.filter((option) => option.toLowerCase().includes(q));
  }, [options, searchValue]);

  const summaryText =
    selectedValues.length === 0 ? 'None selected' : `${selectedValues.length} selected`;

  return (
    <div ref={rootRef} className="relative">
      <div className="rounded-md border border-slate-200 bg-white focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
        <div className="flex items-center gap-1 px-2 py-1">
          <input
            value={searchValue}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (!isOpen) setIsOpen(true);
            }}
            placeholder={placeholder}
            className="w-full bg-transparent text-xs text-slate-700 outline-none"
          />
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="shrink-0 text-[10px] text-slate-400"
            aria-label="Toggle filter options"
          >
            ▾
          </button>
        </div>
      </div>

      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            style={dropdownStyle}
            className="rounded-md border border-slate-200 bg-white shadow-lg"
          >
            <div className="max-h-44 space-y-1 overflow-auto p-2">
              {filteredOptions.length === 0 ? (
                <p className="px-1 py-1 text-xs text-slate-400">No options</p>
              ) : (
                filteredOptions.map((option) => {
                  const label = option || '(empty)';
                  const checked = selectedValues.includes(option);
                  return (
                    <label
                      key={option || '__empty'}
                      className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) => toggleOption(option, v)}
                      />
                      <span className="truncate">{label}</span>
                    </label>
                  );
                })
              )}
            </div>
            <div className="border-t border-slate-100 p-2">
              <div className="mb-1 px-1 text-[11px] text-slate-400">{summaryText}</div>
              <button
                type="button"
                onClick={clearAll}
                className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-50"
              >
                Clear
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

/**
 * Generic data grid with sorting, filtering, resizing, selection, pagination, and reordering.
 * @param props Data grid props.
 * @param props.data Row data array.
 * @param props.columns Column definitions.
 * @param props.rowKey Optional custom row id resolver.
 * @param props.emptyMessage Message shown when no rows are visible.
 * @param props.isSelector Whether row selection is enabled.
 * @param props.pagination Whether pagination is enabled.
 * @param props.initialPageSize Initial page size value.
 * @param props.pageSizeOptions Allowed page size values.
 * @param props.onSelectionChange Callback when selected rows change.
 * @returns Data grid table and pagination controls.
 */
const CustomDataGrid = <T extends Record<string, unknown>>({
  title = 'Data Grid',
  data,
  columns,
  rowKey,
  emptyMessage = 'No rows to display',
  isSelector = true,
  pagination = true,
  initialPageSize = 10,
  pageSizeOptions = [10, 20, 30, 50],
  onSelectionChange,
  className = '',
}: CustomDataGridProps<T>) => {
  const initialColumnWidths = useMemo(() => {
    return columns.reduce<Record<string, number>>((acc, col) => {
      if (typeof col.width === 'number') {
        acc[col.key] = col.width;
      }
      return acc;
    }, {});
  }, [columns]);

  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [textFilters, setTextFilters] = useState<Record<string, string>>({});
  const [multiFilters, setMultiFilters] = useState<Record<string, string[]>>({});
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(initialColumnWidths);
  const [columnOrder, setColumnOrder] = useState<string[]>(() => columns.map((col) => col.key));
  const [dragColumnKey, setDragColumnKey] = useState<string | null>(null);
  const [dropTargetKey, setDropTargetKey] = useState<string | null>(null);
  const [dropSide, setDropSide] = useState<'left' | 'right' | null>(null);
  const [activeFilterKey, setActiveFilterKey] = useState<string | null>(null);
  const [filterPopoverStyle, setFilterPopoverStyle] = useState<CSSProperties>({});
  const filterButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const filterPopoverRef = useRef<HTMLDivElement | null>(null);
  const activeMultiDropdownRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  const orderedColumns = useMemo(() => {
    const map = new Map(columns.map((col) => [col.key, col]));
    const ordered = columnOrder
      .map((key) => map.get(key))
      .filter((col): col is GridColumn<T> => Boolean(col));

    // Keep new columns visible even if they were not in existing order state.
    const missing = columns.filter((col) => !columnOrder.includes(col.key));
    return [...ordered, ...missing];
  }, [columnOrder, columns]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    setContainerWidth(el.clientWidth);
    return () => observer.disconnect();
  }, []);

  const { effectiveColumnWidths, tableWidth } = useMemo(() => {
    const selectionWidth = isSelector ? 52 : 0;
    const flexColKeys = new Set<string>();
    let fixedSum = selectionWidth;

    orderedColumns.forEach((col) => {
      const overridden = columnWidths[col.key];
      if (overridden !== undefined) {
        fixedSum += overridden;
      } else if (typeof col.width === 'number') {
        fixedSum += col.width;
      } else {
        flexColKeys.add(col.key);
      }
    });

    const widths: Record<string, number> = {};

    if (flexColKeys.size > 0) {
      const remaining = containerWidth > 0 ? Math.max(0, containerWidth - fixedSum) : 0;
      const flexWidth =
        containerWidth > 0 && remaining > flexColKeys.size * DEFAULT_MIN_COL_WIDTH
          ? Math.floor(remaining / flexColKeys.size)
          : DEFAULT_COL_WIDTH;

      orderedColumns.forEach((col) => {
        widths[col.key] =
          columnWidths[col.key] ?? (typeof col.width === 'number' ? col.width : flexWidth);
      });
    } else {
      orderedColumns.forEach((col) => {
        widths[col.key] =
          columnWidths[col.key] ?? (typeof col.width === 'number' ? col.width : DEFAULT_COL_WIDTH);
      });
    }

    const total = orderedColumns.reduce((s, col) => s + widths[col.key], selectionWidth);
    return { effectiveColumnWidths: widths, tableWidth: total };
  }, [orderedColumns, columnWidths, containerWidth, isSelector]);

  /**
   * Cycles sort state for a column: asc -> desc -> none.
   * @param key Column key.
   */
  const handleSort = (key: string) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDirection('asc');
      return;
    }

    if (sortDirection === 'asc') {
      setSortDirection('desc');
      return;
    }

    if (sortDirection === 'desc') {
      setSortDirection(null);
      setSortKey(null);
      return;
    }

    setSortDirection('asc');
  };

  /**
   * Updates text filter for a column and resets to first page.
   * @param key Column key.
   * @param value Filter text.
   */
  const handleTextFilterChange = (key: string, value: string) => {
    setTextFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  /**
   * Updates multi-select filter for a column and resets to first page.
   * @param key Column key.
   * @param values Selected filter options.
   */
  const handleMultiFilterChange = (key: string, values: string[]) => {
    setMultiFilters((prev) => ({ ...prev, [key]: values }));
    setCurrentPage(1);
  };

  /**
   * Starts column resize tracking from mouse drag events.
   * @param event Mouse down event from resize handle.
   * @param key Column key to resize.
   */
  const startResize = (event: React.MouseEvent, key: string) => {
    event.preventDefault();
    event.stopPropagation();

    const startX = event.clientX;
    const startWidth = effectiveColumnWidths[key] ?? DEFAULT_COL_WIDTH;
    const minWidth =
      orderedColumns.find((col) => col.key === key)?.minWidth ?? DEFAULT_MIN_COL_WIDTH;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const nextWidth = Math.max(minWidth, startWidth + deltaX);
      setColumnWidths((prev) => ({ ...prev, [key]: nextWidth }));
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // Build unique option lists per column for multi-select filtering.
  const multiSelectOptions = useMemo(() => {
    return orderedColumns.reduce<Record<string, string[]>>((acc, col) => {
      const values = new Set<string>();
      data.forEach((row) => {
        values.add(String(row[col.key] ?? ''));
      });
      acc[col.key] = Array.from(values).sort((a, b) => a.localeCompare(b));
      return acc;
    }, {});
  }, [data, orderedColumns]);

  // Apply filters first, then sort to produce the displayed dataset.
  const filteredAndSortedData = useMemo(() => {
    const filtered = data.filter((row) => {
      return orderedColumns.every((col) => {
        const textFilter = (textFilters[col.key] ?? '').trim().toLowerCase();
        const selectedOptions = multiFilters[col.key] ?? [];

        const valueString = String(row[col.key] ?? '');
        const textMatched = !textFilter || valueString.toLowerCase().includes(textFilter);
        const multiMatched = selectedOptions.length === 0 || selectedOptions.includes(valueString);

        return textMatched && multiMatched;
      });
    });

    if (!sortKey || !sortDirection) return filtered;

    const sorted = [...filtered].sort((a, b) => {
      const aValue = toComparableValue(a[sortKey]);
      const bValue = toComparableValue(b[sortKey]);

      if (aValue < bValue) return -1;
      if (aValue > bValue) return 1;
      return 0;
    });

    return sortDirection === 'asc' ? sorted : sorted.reverse();
  }, [data, multiFilters, orderedColumns, sortDirection, sortKey, textFilters]);

  const totalRows = filteredAndSortedData.length;
  const totalPages = pagination ? Math.max(1, Math.ceil(totalRows / pageSize)) : 1;
  const effectiveCurrentPage = Math.min(currentPage, totalPages);

  const pageStart = pagination ? (effectiveCurrentPage - 1) * pageSize : 0;
  const pageEnd = pagination ? pageStart + pageSize : filteredAndSortedData.length;

  const pagedRows = filteredAndSortedData.slice(pageStart, pageEnd);

  const pagedRowIds = useMemo(
    () => pagedRows.map((row, index) => (rowKey ? rowKey(row, pageStart + index) : `row-${pageStart + index}`)),
    [pagedRows, pageStart, rowKey],
  );
  const isAllPageRowsSelected =
    pagedRowIds.length > 0 && pagedRowIds.every((id) => selectedRowIds.has(id));

  /**
   * Toggles selected state for a single row.
   * @param rowId Target row id.
   * @param checked Checkbox state.
   */
  const toggleRowSelection = useCallback((rowId: string, checked: boolean | 'indeterminate') => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (checked === true) {
        next.add(rowId);
      } else {
        next.delete(rowId);
      }
      return next;
    });
  }, []);

  /**
   * Selects or unselects rows visible on the current page.
   * @param checked Checkbox state.
   */
  const toggleAllOnPage = useCallback((checked: boolean | 'indeterminate') => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      pagedRowIds.forEach((id) => {
        if (checked === true) {
          next.add(id);
        } else {
          next.delete(id);
        }
      });
      return next;
    });
  }, [pagedRowIds]);

  const rowsById = useMemo(() => {
    return data.reduce<Map<string, T>>((acc, row, index) => {
      acc.set(rowKey ? rowKey(row, index) : `row-${index}`, row);
      return acc;
    }, new Map<string, T>());
  }, [data, rowKey]);

  const selectedRows = useMemo(() => {
    const selected: T[] = [];
    selectedRowIds.forEach((id) => {
      const row = rowsById.get(id);
      if (row) {
        selected.push(row);
      }
    });
    return selected;
  }, [rowsById, selectedRowIds]);

  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(selectedRows);
    }
  }, [onSelectionChange, selectedRows]);

  useEffect(() => {
    if (!activeFilterKey) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const btn = filterButtonRefs.current[activeFilterKey];
      const inFilterPopover = filterPopoverRef.current?.contains(target);
      const inFilterButton = btn?.contains(target);
      const inMultiDropdown = activeMultiDropdownRef.current?.contains(target);
      if (inFilterPopover || inFilterButton || inMultiDropdown) return;
      setActiveFilterKey(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [activeFilterKey]);

  const visiblePageButtons = useMemo(() => {
    const range: number[] = [];
    const start = Math.max(1, effectiveCurrentPage - 2);
    const end = Math.min(totalPages, effectiveCurrentPage + 2);
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  }, [effectiveCurrentPage, totalPages]);

  /**
   * Reorders a dragged column around a target column based on drop side.
   * @param fromKey Dragged column key.
   * @param toKey Target column key.
   * @param side Drop side relative to target column.
   */
  const hasActiveFilter = (key: string) =>
    !!(textFilters[key] || (multiFilters[key] ?? []).length > 0);

  const openFilter = (key: string, btn: HTMLButtonElement) => {
    if (activeFilterKey === key) {
      setActiveFilterKey(null);
      return;
    }
    const rect = btn.getBoundingClientRect();
    const popoverWidth = 224;
    const left = Math.min(rect.left, window.innerWidth - popoverWidth - 8);
    setFilterPopoverStyle({
      position: 'fixed',
      top: rect.bottom + 6,
      left: Math.max(8, left),
      width: popoverWidth,
      zIndex: 9999,
    });
    setActiveFilterKey(key);
  };

  const reorderColumns = (fromKey: string, toKey: string, side: 'left' | 'right') => {
    if (fromKey === toKey) return;

    setColumnOrder((prev) => {
      const fromIndex = prev.indexOf(fromKey);
      if (fromIndex < 0 || !prev.includes(toKey)) return prev;

      const next = [...prev];
      next.splice(fromIndex, 1);
      const adjustedToIndex = next.indexOf(toKey);
      const insertAt = side === 'left' ? adjustedToIndex : adjustedToIndex + 1;
      next.splice(insertAt, 0, fromKey);
      return next;
    });
  };

  const resetGrid = () => {
    setColumnWidths(initialColumnWidths);
    setColumnOrder(columns.map((col) => col.key));
    setSortKey(null);
    setSortDirection(null);
    setTextFilters({});
    setMultiFilters({});
    setSelectedRowIds(new Set());
    setCurrentPage(1);
  };

  return (
    <>
      <div
        ref={containerRef}
        className={`flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white ${className}`}
      >
        <div className="shrink-0 flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <span className="text-base">
            <strong>{title}</strong>
          </span>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={resetGrid}
              className="rounded-md border border-slate-200 bg-white px-2 py-1"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
        <div
          className="flex-1 min-h-0 overflow-auto"
          style={{
            scrollbarGutter: 'stable',
            overflowX: 'auto',
            overflowY: 'auto',
          }}
        >
          <table
            className="border-collapse text-sm"
            style={{ width: tableWidth, tableLayout: 'fixed' }}
          >
            <colgroup>
              {isSelector && <col style={{ width: '52px' }} />}
              {orderedColumns.map((col) => (
                <col
                  key={col.key}
                  style={{ width: `${effectiveColumnWidths[col.key] ?? DEFAULT_COL_WIDTH}px` }}
                />
              ))}
            </colgroup>
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-slate-200 bg-slate-50">
                {isSelector && (
                  <th className="w-[52px] border-r border-slate-200 px-3 py-2 text-center">
                    <Checkbox
                      checked={isAllPageRowsSelected}
                      onCheckedChange={toggleAllOnPage}
                      aria-label="Select all rows on this page"
                    />
                  </th>
                )}
                {orderedColumns.map((col) => {
                  const isSorted = sortKey === col.key && sortDirection;
                  const sortMark = isSorted ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp size={16} />
                    ) : (
                      <ArrowDown size={16} />
                    )
                  ) : (
                    <ArrowUpDown size={16} />
                  );

                  const isDropTarget = dropTargetKey === col.key && dragColumnKey !== col.key;

                  return (
                    <th
                      key={col.key}
                      draggable
                      onDragStart={() => {
                        setDragColumnKey(col.key);
                        setDropTargetKey(null);
                        setDropSide(null);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (!dragColumnKey || dragColumnKey === col.key) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        const side: 'left' | 'right' =
                          e.clientX < rect.left + rect.width / 2 ? 'left' : 'right';
                        setDropTargetKey(col.key);
                        setDropSide(side);
                      }}
                      onDrop={() => {
                        if (dragColumnKey && dropTargetKey && dropSide) {
                          reorderColumns(dragColumnKey, dropTargetKey, dropSide);
                        }
                        setDragColumnKey(null);
                        setDropTargetKey(null);
                        setDropSide(null);
                      }}
                      onDragEnd={() => {
                        setDragColumnKey(null);
                        setDropTargetKey(null);
                        setDropSide(null);
                      }}
                      className={`group relative border-r border-slate-200 px-3 py-2 text-left font-semibold text-slate-700 last:border-r-0 ${
                        dragColumnKey === col.key ? 'bg-sky-100/70 opacity-50' : ''
                      }`}
                      style={{ textAlign: col.align ?? 'left' }}
                    >
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => col.sortable !== false && handleSort(col.key)}
                          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                          title="Click to sort · Drag header to reorder"
                        >
                          <span className="truncate">{col.header}</span>
                          {col.sortable !== false && (
                            <span className="shrink-0 text-[11px] text-slate-400">{sortMark}</span>
                          )}
                        </button>
                        {col.filterable !== false && (
                          <button
                            ref={(el) => {
                              filterButtonRefs.current[col.key] = el;
                            }}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openFilter(col.key, e.currentTarget);
                            }}
                            className={`shrink-0 rounded p-0.5 transition-colors ${
                              hasActiveFilter(col.key)
                                ? 'text-sky-500 hover:text-sky-600'
                                : activeFilterKey === col.key
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'text-slate-300 hover:bg-slate-100 hover:text-slate-500'
                            }`}
                            title="Filter"
                          >
                            <Funnel size={16} />
                          </button>
                        )}
                      </div>
                      <div
                        role="separator"
                        aria-orientation="vertical"
                        onMouseDown={(e) => startResize(e, col.key)}
                        className="absolute top-0 right-0 h-full w-2 cursor-col-resize select-none bg-transparent transition group-hover:bg-sky-200/50"
                      />
                      {isDropTarget && dropSide === 'left' && (
                        <div className="pointer-events-none absolute inset-y-0 left-0 z-20 flex flex-col items-center">
                          <div
                            className="h-2 w-2 rounded-full bg-sky-500"
                            style={{ marginLeft: '-3px' }}
                          />
                          <div className="w-0.5 flex-1 bg-sky-500" />
                        </div>
                      )}
                      {isDropTarget && dropSide === 'right' && (
                        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 flex flex-col items-center">
                          <div
                            className="h-2 w-2 rounded-full bg-sky-500"
                            style={{ marginRight: '-3px' }}
                          />
                          <div className="w-0.5 flex-1 bg-sky-500" />
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {pagedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={orderedColumns.length + (isSelector ? 1 : 0)}
                    className="px-4 py-8 text-center text-sm text-slate-400"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                pagedRows.map((row, index) => {
                  const rowId = rowKey ? rowKey(row, pageStart + index) : `row-${pageStart + index}`;
                  return (
                    <GridRow
                      key={rowId}
                      row={row}
                      rowId={rowId}
                      columns={orderedColumns}
                      isSelected={selectedRowIds.has(rowId)}
                      isSelector={isSelector}
                      onToggleRowSelection={toggleRowSelection}
                    />
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="shrink-0 flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <span>
            Total: <strong>{totalRows}</strong>
          </span>
          {isSelector && (
            <span>
              Selected: <strong>{selectedRowIds.size}</strong>
            </span>
          )}

          <div className="ml-auto flex items-center gap-2">
            <label className="text-slate-500">Page size</label>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-md border border-slate-200 bg-white px-2 py-1"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>

            {pagination && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={effectiveCurrentPage === 1}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Prev
                </button>

                {visiblePageButtons.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`rounded-md border px-2 py-1 ${
                      page === effectiveCurrentPage
                        ? 'border-sky-300 bg-sky-100 text-sky-700'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={effectiveCurrentPage === totalPages}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      {activeFilterKey &&
        createPortal(
          <div
            ref={filterPopoverRef}
            style={filterPopoverStyle}
            className="rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
          >
            {(() => {
              const col = orderedColumns.find((c) => c.key === activeFilterKey);
              if (!col) return null;
              const variant = col.filterVariant ?? 'text';
              if (variant === 'none') return null;
              const hasFilter = hasActiveFilter(activeFilterKey);
              return (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">{col.header}</span>
                    {hasFilter && (
                      <button
                        type="button"
                        onClick={() => {
                          handleTextFilterChange(activeFilterKey, '');
                          handleMultiFilterChange(activeFilterKey, []);
                        }}
                        className="text-[11px] text-slate-400 hover:text-rose-500"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {variant === 'text' && (
                    <input
                      autoFocus
                      value={textFilters[activeFilterKey] ?? ''}
                      onChange={(e) => handleTextFilterChange(activeFilterKey, e.target.value)}
                      placeholder="Search..."
                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                    />
                  )}
                  {variant === 'multi' && (
                    <MultiSelectDropdown
                      options={multiSelectOptions[activeFilterKey] ?? []}
                      selectedValues={multiFilters[activeFilterKey] ?? []}
                      searchValue={textFilters[activeFilterKey] ?? ''}
                      onSearchChange={(value) => handleTextFilterChange(activeFilterKey, value)}
                      onChange={(values) => handleMultiFilterChange(activeFilterKey, values)}
                      placeholder={col.placeholder ?? 'Search / Select...'}
                      dropdownRootRef={activeMultiDropdownRef}
                    />
                  )}
                </div>
              );
            })()}
          </div>,
          document.body,
        )}
    </>
  );
};

export default CustomDataGrid;
