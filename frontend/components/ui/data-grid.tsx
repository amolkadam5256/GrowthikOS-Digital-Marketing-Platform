"use client";

import * as React from "react";
import { useCallback, useMemo, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef, GridReadyEvent, CellClickedEvent } from "ag-grid-community";
import { AllCommunityModule, ModuleRegistry, themeQuartz } from "ag-grid-community";
import { cn } from "@/lib/utils";

// Register all community modules
ModuleRegistry.registerModules([AllCommunityModule]);

// ── AG Grid Wrapper ─────────────────────────────────────────────────────────
interface DataGridProps<TData = Record<string, unknown>> {
  rowData: TData[];
  columnDefs: ColDef<TData>[];
  onRowClick?: (data: TData) => void;
  loading?: boolean;
  pagination?: boolean;
  pageSize?: number;
  selectable?: boolean;
  onSelectionChanged?: (selected: TData[]) => void;
  height?: string;
  className?: string;
  darkMode?: boolean;
}

export function DataGrid<TData extends Record<string, unknown>>({
  rowData,
  columnDefs,
  onRowClick,
  loading = false,
  pagination = true,
  pageSize = 20,
  selectable = false,
  onSelectionChanged,
  height = "500px",
  className,
  darkMode = true,
}: DataGridProps<TData>) {
  const gridRef = React.useRef<AgGridReact<TData>>(null);

  const defaultColDef = useMemo<ColDef<TData>>(
    () => ({
      sortable: true,
      filter: true,
      resizable: true,
      minWidth: 120,
    }),
    [],
  );

  const onGridReady = useCallback((_params: GridReadyEvent) => {
    gridRef.current?.api.sizeColumnsToFit();
  }, []);

  const onCellClicked = useCallback(
    (event: CellClickedEvent<TData>) => {
      if (event.data) {
        onRowClick?.(event.data);
      }
    },
    [onRowClick],
  );

  const agTheme = themeQuartz.withParams({
    wrapperBorderRadius: 8,
    headerFontSize: 12,
    fontSize: 13,
  });

  return (
    <div
      className={cn("w-full overflow-hidden rounded-lg border", className)}
      style={{ height }}
    >
      <AgGridReact
        ref={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        onGridReady={onGridReady}
        onCellClicked={onCellClicked}
        onSelectionChanged={() => {
          if (onSelectionChanged && gridRef.current) {
            onSelectionChanged(gridRef.current.api.getSelectedRows());
          }
        }}
        loading={loading}
        pagination={pagination}
        paginationPageSize={pageSize}
        rowSelection={selectable ? "multiple" : undefined}
        theme={agTheme}
        animateRows
      />
    </div>
  );
}

// ── View Toggle ─────────────────────────────────────────────────────────────
export type ViewMode = "table" | "grid" | "list" | "kanban";

interface ViewToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
  views?: ViewMode[];
  className?: string;
}

export function ViewToggle({
  value,
  onChange,
  views = ["table", "grid", "list"],
  className,
}: ViewToggleProps) {
  const icons: Record<ViewMode, React.ReactNode> = {
    table: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M3 9h18M3 15h18M9 3v18" />
      </svg>
    ),
    grid: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <rect width="7" height="7" x="3" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="3" rx="1" />
        <rect width="7" height="7" x="3" y="14" rx="1" />
        <rect width="7" height="7" x="14" y="14" rx="1" />
      </svg>
    ),
    list: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <line x1="8" x2="21" y1="6" y2="6" /><line x1="8" x2="21" y1="12" y2="12" /><line x1="8" x2="21" y1="18" y2="18" />
        <line x1="3" x2="3.01" y1="6" y2="6" /><line x1="3" x2="3.01" y1="12" y2="12" /><line x1="3" x2="3.01" y1="18" y2="18" />
      </svg>
    ),
    kanban: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M9 3v18M3 9h6" />
      </svg>
    ),
  };

  return (
    <div className={cn("inline-flex items-center rounded-lg border bg-muted/50 p-0.5", className)}>
      {views.map((view) => (
        <button
          key={view}
          onClick={() => onChange(view)}
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-lg transition",
            value === view
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
          aria-label={`${view} view`}
        >
          {icons[view]}
        </button>
      ))}
    </div>
  );
}

// ── Kanban Board ────────────────────────────────────────────────────────────
export interface KanbanColumn<T> {
  id: string;
  title: string;
  items: T[];
  color?: string;
}

interface KanbanBoardProps<T extends { id: string }> {
  columns: KanbanColumn<T>[];
  renderCard: (item: T) => React.ReactNode;
  onDragEnd?: (fromCol: string, toCol: string, itemId: string) => void;
  className?: string;
}

export function KanbanBoard<T extends { id: string }>({
  columns,
  renderCard,
  onDragEnd,
  className,
}: KanbanBoardProps<T>) {
  const [dragItem, setDragItem] = useState<{ colId: string; itemId: string } | null>(null);

  return (
    <div className={cn("flex gap-4 overflow-x-auto pb-4", className)}>
      {columns.map((col) => (
        <div
          key={col.id}
          className="w-72 shrink-0 rounded-lg border bg-muted/30"
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (dragItem && onDragEnd) {
              onDragEnd(dragItem.colId, col.id, dragItem.itemId);
              setDragItem(null);
            }
          }}
        >
          {/* Column header */}
          <div className="flex items-center gap-2 border-b px-3 py-2.5">
            {col.color && (
              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: col.color }} />
            )}
            <span className="text-sm font-semibold">{col.title}</span>
            <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {col.items.length}
            </span>
          </div>

          {/* Cards */}
          <div className="space-y-2 p-2 min-h-[100px]">
            {col.items.map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDragItem({ colId: col.id, itemId: item.id })}
                className={cn(
                  "cursor-grab rounded-lg border bg-background p-3 shadow-sm transition hover:shadow-md active:cursor-grabbing",
                  dragItem?.itemId === item.id && "opacity-50",
                )}
              >
                {renderCard(item)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

