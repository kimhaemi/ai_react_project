import LedgerSheet from "./LedgerSheet";
import "@/css/screens/ledger.css";

/** 가계부 › 내역 입력 */
export default function LedgerScreen() {
  return (
    <main className="page">
      <h1 className="page__title">가계부</h1>
      <LedgerSheet />
    </main>
  );
}
