import type { LedgerEntry } from "@/types/ledger";

/** 원 단위 금액 표시 (1,234,000) */
export const formatWon = (n: number) => n.toLocaleString("ko-KR");

/** YYYY-MM 을 n달 옮김 */
export function shiftMonth(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** 그 달의 마지막 날짜 YYYY-MM-DD */
export function lastDayOfMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${month}-${String(new Date(y, m, 0).getDate()).padStart(2, "0")}`;
}

/** 새 행 id. (crypto.randomUUID 는 http 주소(모바일 에뮬레이터 등)에서 쓸 수 없어서 직접 만듦) */
export const newEntryId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** 아무것도 입력하지 않은 행 (저장할 때 뺌) */
export const isBlankEntry = (e: LedgerEntry) => !e.item && !e.category && !e.memo && !e.amount;

/** 수입/지출 합계 */
export function totals(entries: LedgerEntry[]) {
  let income = 0;
  let expense = 0;
  for (const e of entries) {
    if (e.type === "income") income += e.amount;
    else expense += e.amount;
  }
  return { income, expense, balance: income - expense };
}
