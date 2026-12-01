import type { Metadata } from "next";
import LedgerSummaryScreen from "@/components/view/ledger/LedgerSummaryScreen";

export const metadata: Metadata = { title: "월별 요약" };

export default function Page() {
  return <LedgerSummaryScreen />;
}
