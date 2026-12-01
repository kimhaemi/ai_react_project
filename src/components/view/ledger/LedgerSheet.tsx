"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AgGridReact } from "ag-grid-react";
import type { CellClassParams, ICellEditorParams } from "ag-grid-community";
import { DataGrid, numberFormatter, type CellEditParams, type ColDef } from "@/components/ui/grid";
import { Button } from "@/components/ui";
import { useToday, useUI } from "@/hooks";
import { ledgerApi } from "@/lib/api/ledger";
import { DEFAULT_LEDGER_SETTINGS, ENTRY_TYPE_LABEL, type EntryType, type LedgerEntry, type LedgerSettings } from "@/types/ledger";
import { LedgerTotals } from "./LedgerTotals";
import { LedgerGridSkeleton } from "./LedgerSkeleton";
import { isBlankEntry, lastDayOfMonth, newEntryId, shiftMonth, totals } from "./ledger-utils";
import "@/css/screens/ledger.css";

const errorMessage = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);
const typeClass = (p: CellClassParams<LedgerEntry>) => (p.data ? `ledger__cell--${p.data.type}` : "");

/**
 * 가계부 내역 — 엑셀처럼 칸을 바로 고치고 [저장] 으로 한 달치를 한 번에 저장
 * (칸 선택 후 바로 입력 / Enter·F2·더블클릭 편집, Enter 저장 후 아래 칸, Esc 취소, Ctrl+S 저장)
 */
export default function LedgerSheet() {
  const today = useToday();
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  // 오늘 날짜는 브라우저에서만 알 수 있으므로, 고르기 전에는 이번 달
  const month = pickedMonth ?? today?.slice(0, 7) ?? null;

  const [settings, setSettings] = useState<LedgerSettings>(DEFAULT_LEDGER_SETTINGS);
  /** 서버에 저장된 내역 (되돌리기 기준) */
  const [saved, setSaved] = useState<LedgerEntry[]>([]);
  /** 화면에서 고치고 있는 내역 */
  const [rows, setRows] = useState<LedgerEntry[]>([]);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const gridRef = useRef<AgGridReact<LedgerEntry>>(null);
  const ui = useUI();

  // 분류·결제 수단 (처음 한 번)
  useEffect(() => {
    ledgerApi
      .settings()
      .then(setSettings)
      .catch(() => ui.toast.warning("분류 목록을 불러오지 못해 기본 분류를 사용합니다."));
  }, [ui.toast]);

  // 달이 바뀌면 그 달 내역 조회
  useEffect(() => {
    if (!month) return;
    let cancelled = false;
    ledgerApi
      .entries(month)
      .then((data) => {
        if (cancelled) return;
        setSaved(data);
        setRows(data);
        setDirty(false);
        setSelectedIds([]);
        setLoadError(null);
      })
      .catch((e) => !cancelled && setLoadError(errorMessage(e, "내역을 불러오지 못했습니다.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [month, reloadKey]);

  /** 저장하지 않은 내용이 있으면 물어보고 진행 */
  const confirmDiscard = useCallback(
    async () => !dirty || ui.confirm("저장하지 않은 내용이 있습니다.\n저장하지 않고 이동할까요?", { title: "저장 안 함", okText: "이동" }),
    [dirty, ui],
  );

  const goMonth = async (next: string) => {
    if (!month || next === month || !/^\d{4}-\d{2}$/.test(next)) return;
    if (!(await confirmDiscard())) return;
    setLoading(true);
    setPickedMonth(next);
  };

  const reload = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  const save = useCallback(async () => {
    if (!month) return;
    const entries = rows.filter((e) => !isBlankEntry(e));
    const result = await ui.run(() => ledgerApi.saveEntries(month, entries), {
      loading: "저장 중입니다...",
      success: `${month} 내역 ${entries.length}건을 저장했습니다.`,
    });
    if (!result) return;
    setSaved(result);
    setRows(result);
    setDirty(false);
  }, [month, rows, ui]);

  // 단축키에서 항상 최신 save 를 부르기 위해 보관
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  // Ctrl+S 저장, 저장 안 하고 창 닫기 경고
  useEffect(() => {
    if (!dirty) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        gridRef.current?.api.stopEditing();
        // 편집 중이던 값이 화면 내역에 반영된 뒤 저장
        setTimeout(() => void saveRef.current());
      }
    };
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [dirty]);

  const addRow = () => {
    if (!month) return;
    const entry: LedgerEntry = {
      id: newEntryId(),
      date: today?.startsWith(month) ? today : `${month}-01`,
      type: "expense",
      category: "",
      item: "",
      amount: 0,
      payment: "",
      memo: "",
    };
    setRows((list) => [...list, entry]);
    setDirty(true);
    // 그려진 다음 새 행의 [내용] 칸으로 이동
    requestAnimationFrame(() => {
      const api = gridRef.current?.api;
      const node = api?.getRowNode(entry.id);
      if (!api || node?.rowIndex == null) return;
      api.ensureNodeVisible(node);
      api.setFocusedCell(node.rowIndex, "item");
    });
  };

  const removeSelected = () => {
    const targets = new Set(selectedIds);
    setRows((list) => list.filter((e) => !targets.has(e.id)));
    setSelectedIds([]);
    setDirty(true);
  };

  const revert = async () => {
    if (!(await ui.confirm("마지막으로 저장한 상태로 되돌립니다.", { title: "되돌리기", okText: "되돌리기" }))) return;
    setRows(saved);
    setSelectedIds([]);
    setDirty(false);
  };

  // 칸 편집 → 화면 내역만 바꿈 (저장은 [저장] 버튼)
  const editCell = useCallback(
    ({ data, field, newValue }: CellEditParams<LedgerEntry>) => {
      let patch: Partial<LedgerEntry>;
      switch (field) {
        case "amount": {
          const n = Math.round(Number(newValue ?? 0));
          if (!Number.isFinite(n) || n < 0) {
            ui.toast.warning("금액은 0 이상의 숫자로 입력해 주세요.");
            return;
          }
          patch = { amount: n };
          break;
        }
        case "date": {
          const date = String(newValue ?? "");
          if (!month || !date.startsWith(month) || date > lastDayOfMonth(month)) {
            ui.toast.warning(`${month} 월의 날짜만 입력할 수 있습니다.`);
            return;
          }
          patch = { date };
          break;
        }
        case "type": {
          const type = newValue as EntryType;
          const list = type === "income" ? settings.incomeCategories : settings.expenseCategories;
          // 수입/지출이 바뀌면 맞지 않는 분류는 비움
          patch = { type, category: list.includes(data.category) ? data.category : "" };
          break;
        }
        default:
          patch = { [field]: String(newValue ?? "").trim() };
      }
      setRows((list) => list.map((e) => (e.id === data.id ? { ...e, ...patch } : e)));
      setDirty(true);
    },
    [month, settings, ui.toast],
  );

  const columnDefs = useMemo<ColDef<LedgerEntry>[]>(() => {
    const select = (values: string[]) => ({ values: ["", ...values] });
    return [
      {
        field: "date",
        headerName: "날짜",
        width: 140,
        editable: true,
        cellEditor: "agDateStringCellEditor",
        cellEditorParams: month ? { min: `${month}-01`, max: lastDayOfMonth(month) } : undefined,
      },
      {
        field: "type",
        headerName: "구분",
        width: 90,
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: { values: ["expense", "income"] },
        valueFormatter: (p) => ENTRY_TYPE_LABEL[p.value as EntryType] ?? "",
        cellClass: typeClass,
      },
      {
        field: "category",
        headerName: "분류",
        width: 130,
        editable: true,
        // 수입/지출에 따라 고를 수 있는 분류가 다름
        cellEditorSelector: (p: ICellEditorParams<LedgerEntry>) => ({
          component: "agSelectCellEditor",
          params: select(p.data?.type === "income" ? settings.incomeCategories : settings.expenseCategories),
        }),
      },
      { field: "item", headerName: "내용", flex: 1, minWidth: 180, editable: true, cellEditorParams: { maxLength: 100 } },
      {
        field: "amount",
        headerName: "금액",
        width: 140,
        type: "rightAligned",
        editable: true,
        cellEditor: "agNumberCellEditor",
        cellEditorParams: { min: 0, precision: 0, showStepperButtons: false },
        valueFormatter: numberFormatter,
        cellClass: typeClass,
      },
      {
        field: "payment",
        headerName: "결제 수단",
        width: 120,
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: select(settings.paymentMethods),
      },
      { field: "memo", headerName: "메모", flex: 1, minWidth: 160, editable: true, cellEditorParams: { maxLength: 500 } },
    ];
  }, [month, settings]);

  const sum = useMemo(() => totals(rows), [rows]);

  if (!month) return <LedgerGridSkeleton />;

  return (
    <div className="ledger">
      <div className="ledger__toolbar">
        <div className="ledger__month">
          <Button size="sm" variant="outline" onClick={() => goMonth(shiftMonth(month, -1))} aria-label="이전 달">
            ◀
          </Button>
          <input
            type="month"
            className="control control--sm ledger__month-input"
            value={month}
            onChange={(e) => goMonth(e.target.value)}
            aria-label="조회할 달"
          />
          <Button size="sm" variant="outline" onClick={() => goMonth(shiftMonth(month, 1))} aria-label="다음 달">
            ▶
          </Button>
          {today && !today.startsWith(month) && (
            <Button size="sm" variant="ghost" onClick={() => goMonth(today.slice(0, 7))}>
              이번 달
            </Button>
          )}
        </div>
        <span className="ledger__count">
          총 <b>{rows.length}</b>건{dirty && <em className="ledger__dirty"> · 저장 안 됨</em>}
        </span>
        <div className="ledger__toolbar-right">
          <Button variant="secondary" onClick={addRow} disabled={loading}>
            행 추가
          </Button>
          <Button variant="danger" onClick={removeSelected} disabled={selectedIds.length === 0}>
            선택 삭제{selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
          </Button>
          <Button variant="ghost" onClick={revert} disabled={!dirty}>
            되돌리기
          </Button>
          <Button onClick={save} disabled={!dirty || loading}>
            저장
          </Button>
        </div>
      </div>

      <LedgerTotals income={sum.income} expense={sum.expense} balance={sum.balance} />

      {loadError && (
        <div role="alert" className="ledger__error">
          <span className="ledger__error-text">{loadError}</span>
          <Button size="sm" variant="secondary" onClick={reload}>
            다시 시도
          </Button>
        </div>
      )}

      {loading && rows.length === 0 && !loadError ? (
        <LedgerGridSkeleton />
      ) : (
        <DataGrid<LedgerEntry>
          ref={gridRef}
          loading={loading}
          rowData={rows}
          columnDefs={columnDefs}
          rowIdField="id"
          defaultColDef={{ filter: false }}
          pagination={false}
          rowSelection={{ mode: "multiRow" }}
          emptyMessage="내역이 없습니다. [행 추가] 를 눌러 입력하세요."
          onCellEdit={editCell}
          onSelectionChanged={(e) => setSelectedIds(e.api.getSelectedRows().map((r) => r.id))}
        />
      )}
      <p className="ledger__help">
        칸을 고른 뒤 바로 입력하거나 Enter·더블클릭으로 고칩니다. (Enter 반영 후 아래 칸, Esc 취소) 다 고친 뒤 [저장] 또는 Ctrl+S 를 누르면
        이 달 내역이 한 번에 저장됩니다. 아무것도 입력하지 않은 줄은 저장하지 않습니다.
      </p>
    </div>
  );
}
