"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui";
import { useToday } from "@/hooks";
import { ledgerApi } from "@/lib/api/ledger";
import { ENTRY_TYPE_LABEL, type EntryType, type LedgerSummary } from "@/types/ledger";
import { LedgerPanelSkeleton } from "./LedgerSkeleton";
import { LedgerTotals } from "./LedgerTotals";
import { formatWon } from "./ledger-utils";
import "@/css/screens/ledger.css";

const errorMessage = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

/** 가계부 › 월별 요약 (연간 월별 수입·지출, 분류별 합계) */
export default function LedgerSummaryScreen() {
  const today = useToday();
  const [pickedYear, setPickedYear] = useState<number | null>(null);
  const year = pickedYear ?? (today ? Number(today.slice(0, 4)) : null);
  const [summary, setSummary] = useState<LedgerSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!year) return;
    let cancelled = false;
    ledgerApi
      .summary(year)
      .then((data) => {
        if (cancelled) return;
        setSummary(data);
        setError(null);
      })
      .catch((e) => !cancelled && setError(errorMessage(e, "요약을 불러오지 못했습니다.")));
    return () => {
      cancelled = true;
    };
  }, [year]);

  const total = useMemo(() => {
    const income = summary?.months.reduce((s, m) => s + m.income, 0) ?? 0;
    const expense = summary?.months.reduce((s, m) => s + m.expense, 0) ?? 0;
    return { income, expense, balance: income - expense };
  }, [summary]);

  if (!year || (!summary && !error)) return <LedgerPanelSkeleton />;

  const categoryTable = (type: EntryType) => {
    const list = summary?.categories.filter((c) => c.type === type) ?? [];
    const sum = type === "income" ? total.income : total.expense;
    return (
      <section className="ledger-panel">
        <h2 className="ledger-panel__title">{ENTRY_TYPE_LABEL[type]} 분류별</h2>
        <table className="ledger-table">
          <thead>
            <tr>
              <th scope="col">분류</th>
              <th scope="col" className="ledger-table__num">금액</th>
              <th scope="col" className="ledger-table__num">비율</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td colSpan={3} className="ledger-table__empty">내역이 없습니다.</td>
              </tr>
            ) : (
              list.map((c) => (
                <tr key={c.category}>
                  <td>{c.category}</td>
                  <td className="ledger-table__num">{formatWon(c.amount)}</td>
                  <td className="ledger-table__num">{sum ? ((c.amount / sum) * 100).toFixed(1) : "0.0"}%</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    );
  };

  return (
    <main className="page">
      <h1 className="page__title">월별 요약</h1>
      <div className="ledger">
        <div className="ledger__month">
          <Button size="sm" variant="outline" onClick={() => setPickedYear(year - 1)} aria-label="이전 해">
            ◀
          </Button>
          <strong className="ledger__year">{year}년</strong>
          <Button size="sm" variant="outline" onClick={() => setPickedYear(year + 1)} aria-label="다음 해">
            ▶
          </Button>
        </div>

        {error ? (
          <div role="alert" className="ledger__error">
            <span className="ledger__error-text">{error}</span>
          </div>
        ) : (
          <>
            <LedgerTotals {...total} />
            <div className="ledger__columns">
              <section className="ledger-panel">
                <h2 className="ledger-panel__title">월별</h2>
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th scope="col">월</th>
                      <th scope="col" className="ledger-table__num">수입</th>
                      <th scope="col" className="ledger-table__num">지출</th>
                      <th scope="col" className="ledger-table__num">잔액</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary?.months.map((m) => {
                      const balance = m.income - m.expense;
                      return (
                        <tr key={m.month}>
                          <td>{Number(m.month.slice(5))}월</td>
                          <td className="ledger-table__num ledger__cell--income">{formatWon(m.income)}</td>
                          <td className="ledger-table__num ledger__cell--expense">{formatWon(m.expense)}</td>
                          <td className={`ledger-table__num${balance < 0 ? " ledger__cell--expense" : ""}`}>{formatWon(balance)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th scope="row">합계</th>
                      <td className="ledger-table__num">{formatWon(total.income)}</td>
                      <td className="ledger-table__num">{formatWon(total.expense)}</td>
                      <td className="ledger-table__num">{formatWon(total.balance)}</td>
                    </tr>
                  </tfoot>
                </table>
              </section>
              <div className="ledger__stack">
                {categoryTable("expense")}
                {categoryTable("income")}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
