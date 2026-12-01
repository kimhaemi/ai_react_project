import { formatWon } from "./ledger-utils";

/** 수입 / 지출 / 잔액 합계 카드 */
export function LedgerTotals({ income, expense, balance }: { income: number; expense: number; balance: number }) {
  return (
    <dl className="ledger-totals">
      <div className="ledger-totals__item">
        <dt className="ledger-totals__label">수입</dt>
        <dd className="ledger-totals__value ledger-totals__value--income">{formatWon(income)}원</dd>
      </div>
      <div className="ledger-totals__item">
        <dt className="ledger-totals__label">지출</dt>
        <dd className="ledger-totals__value ledger-totals__value--expense">{formatWon(expense)}원</dd>
      </div>
      <div className="ledger-totals__item">
        <dt className="ledger-totals__label">잔액</dt>
        <dd className={`ledger-totals__value${balance < 0 ? " ledger-totals__value--expense" : ""}`}>{formatWon(balance)}원</dd>
      </div>
    </dl>
  );
}
