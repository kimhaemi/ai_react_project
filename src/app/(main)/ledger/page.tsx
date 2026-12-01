import type { Metadata } from "next";
import LedgerScreen from "@/components/view/ledger/LedgerScreen";

export const metadata: Metadata = { title: "가계부" };

export default function Page() {
  return <LedgerScreen />;
}
