import { randomUUID } from "node:crypto";
import { Router } from "express";
import { isDateString } from "@/lib/date";
import type { EntryType, LedgerEntry, LedgerSettings, LedgerSummary } from "@/types/ledger";
import { HttpError } from "../http-error";
import { readLedger, withLock, writeLedger } from "../store";

/**
 * 가계부 API — 데이터는 data/ledger.json 하나에 저장
 *   GET  /api/ledger/entries?month=YYYY-MM   한 달 내역
 *   PUT  /api/ledger/entries?month=YYYY-MM   한 달 내역 통째로 저장 (body: { entries })
 *   GET  /api/ledger/summary?year=YYYY       연간 요약
 *   GET  /api/ledger/settings                분류·결제 수단
 *   PUT  /api/ledger/settings                분류·결제 수단 저장
 */
export const ledgerRouter = Router();

const MAX_ENTRIES_PER_MONTH = 3000;

function parseMonth(raw: unknown): string {
  const month = String(raw ?? "");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new HttpError(400, "month 는 YYYY-MM 형식으로 보내 주세요.");
  return month;
}

function parseYear(raw: unknown): number {
  const year = Number(raw);
  if (!Number.isInteger(year) || year < 1900 || year > 9999) throw new HttpError(400, "year 는 4자리 연도로 보내 주세요.");
  return year;
}

const text = (v: unknown, max: number, label: string, row: number) => {
  const s = String(v ?? "").trim();
  if (s.length > max) throw new HttpError(400, `${row}번째 줄: ${label}은(는) ${max}자 이하로 입력해 주세요.`);
  return s;
};

/** 한 줄 검사. row 는 오류 메시지용 (1부터) */
function validateEntry(body: unknown, month: string, row: number): LedgerEntry {
  const b = (body ?? {}) as Partial<Record<keyof LedgerEntry, unknown>>;
  const date = String(b.date ?? "");
  if (!isDateString(date)) throw new HttpError(400, `${row}번째 줄: 날짜가 올바르지 않습니다.`);
  if (!date.startsWith(month)) throw new HttpError(400, `${row}번째 줄: ${month} 월의 날짜만 저장할 수 있습니다.`);
  if (b.type !== "income" && b.type !== "expense") throw new HttpError(400, `${row}번째 줄: 수입/지출을 선택해 주세요.`);
  const amount = Number(b.amount);
  if (!Number.isInteger(amount) || amount < 0 || amount > 1e12) {
    throw new HttpError(400, `${row}번째 줄: 금액은 0 이상의 정수로 입력해 주세요.`);
  }
  const id = typeof b.id === "string" && /^[\w-]{1,64}$/.test(b.id) ? b.id : randomUUID();
  return {
    id,
    date,
    type: b.type,
    category: text(b.category, 30, "분류", row),
    item: text(b.item, 100, "내용", row),
    amount,
    payment: text(b.payment, 30, "결제 수단", row),
    memo: text(b.memo, 500, "메모", row),
  };
}

function validateList(v: unknown, label: string): string[] {
  if (!Array.isArray(v)) throw new HttpError(400, `${label} 목록을 배열로 보내 주세요.`);
  const list = [...new Set(v.map((s) => String(s ?? "").trim()).filter(Boolean))];
  if (list.length > 100) throw new HttpError(400, `${label}은(는) 100개까지 등록할 수 있습니다.`);
  if (list.some((s) => s.length > 30)) throw new HttpError(400, `${label} 이름은 30자 이하로 입력해 주세요.`);
  return list;
}

const byDate = (a: LedgerEntry, b: LedgerEntry) => a.date.localeCompare(b.date);

/** 한 달 내역 (날짜순) */
ledgerRouter.get("/entries", async (req, res) => {
  const month = parseMonth(req.query.month);
  const { entries } = await readLedger();
  res.json(entries.filter((e) => e.date.startsWith(month)).sort(byDate));
});

/** 한 달 내역 저장: 그 달의 기존 내역을 보낸 목록으로 바꿈 (엑셀 시트처럼 화면에서 고친 뒤 한 번에 저장) */
ledgerRouter.put("/entries", async (req, res) => {
  const month = parseMonth(req.query.month);
  const raw = (req.body as { entries?: unknown })?.entries;
  if (!Array.isArray(raw)) throw new HttpError(400, "저장할 내역(entries)을 배열로 보내 주세요.");
  if (raw.length > MAX_ENTRIES_PER_MONTH) throw new HttpError(400, `한 달에 ${MAX_ENTRIES_PER_MONTH}줄까지 저장할 수 있습니다.`);
  const entries = raw.map((e, i) => validateEntry(e, month, i + 1));
  if (new Set(entries.map((e) => e.id)).size !== entries.length) throw new HttpError(400, "중복된 id 가 있습니다.");

  const saved = await withLock(async () => {
    const book = await readLedger();
    const others = book.entries.filter((e) => !e.date.startsWith(month));
    await writeLedger({ ...book, entries: [...others, ...entries].sort(byDate) });
    return entries.sort(byDate);
  });
  res.json(saved);
});

/** 연간 요약: 월별 수입/지출, 분류별 합계 */
ledgerRouter.get("/summary", async (req, res) => {
  const year = parseYear(req.query.year);
  const { entries } = await readLedger();
  const months = Array.from({ length: 12 }, (_, i) => ({ month: `${year}-${String(i + 1).padStart(2, "0")}`, income: 0, expense: 0 }));
  const categories = new Map<string, { type: EntryType; category: string; amount: number }>();

  for (const e of entries) {
    if (!e.date.startsWith(`${year}-`)) continue;
    const m = months[Number(e.date.slice(5, 7)) - 1];
    if (!m) continue;
    m[e.type] += e.amount;
    const category = e.category || "(미분류)";
    const key = `${e.type}:${category}`;
    const c = categories.get(key) ?? { type: e.type, category, amount: 0 };
    c.amount += e.amount;
    categories.set(key, c);
  }

  const summary: LedgerSummary = {
    year,
    months,
    categories: [...categories.values()].sort((a, b) => b.amount - a.amount),
  };
  res.json(summary);
});

/** 분류·결제 수단 */
ledgerRouter.get("/settings", async (_req, res) => {
  res.json((await readLedger()).settings);
});

ledgerRouter.put("/settings", async (req, res) => {
  const b = (req.body ?? {}) as Partial<Record<keyof LedgerSettings, unknown>>;
  const settings: LedgerSettings = {
    incomeCategories: validateList(b.incomeCategories, "수입 분류"),
    expenseCategories: validateList(b.expenseCategories, "지출 분류"),
    paymentMethods: validateList(b.paymentMethods, "결제 수단"),
  };
  await withLock(async () => {
    const book = await readLedger();
    await writeLedger({ ...book, settings });
  });
  res.json(settings);
});
