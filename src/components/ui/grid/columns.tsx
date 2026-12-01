import type { ColDef, ICellRendererParams } from "ag-grid-community";

type ActionVariant = "primary" | "danger" | "default";

export interface RowAction<T> {
  label: string;
  onClick: (row: T) => void;
  variant?: ActionVariant;
  /** 행별로 버튼을 숨길 때 사용 */
  hidden?: (row: T) => boolean;
}

/** 수정/삭제 같은 행 버튼 열을 만들어 주는 헬퍼 */
export function actionColumn<T>(
  actions: RowAction<T>[],
  overrides: ColDef<T> = {},
): ColDef<T> {
  return {
    headerName: "관리",
    colId: "__actions",
    width: 70 + actions.length * 45,
    sortable: false,
    filter: false,
    resizable: false,
    suppressMovable: true,
    cellRenderer: (p: ICellRendererParams<T>) => {
      const row = p.data;
      if (!row) return null;
      return (
        <div className="dg-actions">
          {actions
            .filter((a) => !a.hidden?.(row))
            .map((a) => (
              <button
                key={a.label}
                type="button"
                className={`dg-action dg-action--${a.variant ?? "default"}`}
                onClick={(e) => {
                  e.stopPropagation();
                  a.onClick(row);
                }}
                onDoubleClick={(e) => e.stopPropagation()}
              >
                {a.label}
              </button>
            ))}
        </div>
      );
    },
    ...overrides,
  };
}
