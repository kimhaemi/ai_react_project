/** 가계부 — 저장 파일: data/ledger.json (LedgerBook) */

export type EntryType = "income" | "expense";

/** 가계부 한 줄 */
export interface LedgerEntry {
  /** 고유 id (화면에서 행을 추가할 때 만듦) */
  id: string;
  /** 날짜 YYYY-MM-DD */
  date: string;
  /** 수입 / 지출 */
  type: EntryType;
  /** 분류 (식비, 월급 등) */
  category: string;
  /** 내용 */
  item: string;
  /** 금액 (원, 0 이상 정수) */
  amount: number;
  /** 결제 수단 (현금, 카드 등) */
  payment: string;
  memo: string;
}

/** 분류·결제 수단 목록 */
export interface LedgerSettings {
  incomeCategories: string[];
  expenseCategories: string[];
  paymentMethods: string[];
}

/** JSON 파일 전체 구조 */
export interface LedgerBook {
  settings: LedgerSettings;
  entries: LedgerEntry[];
}

/** 연간 요약 */
export interface LedgerSummary {
  year: number;
  /** 1~12월 합계 */
  months: { month: string; income: number; expense: number }[];
  /** 분류별 합계 (금액 큰 순) */
  categories: { type: EntryType; category: string; amount: number }[];
}

export const ENTRY_TYPE_LABEL: Record<EntryType, string> = { income: "수입", expense: "지출" };

export const DEFAULT_LEDGER_SETTINGS: LedgerSettings = {
  incomeCategories: ["월급", "부수입", "용돈", "이자", "기타수입"],
  expenseCategories: ["식비", "주거/통신", "교통", "생활용품", "의료/건강", "문화/여가", "교육", "경조사", "기타지출"],
  paymentMethods: ["현금", "체크카드", "신용카드", "계좌이체"],
};
