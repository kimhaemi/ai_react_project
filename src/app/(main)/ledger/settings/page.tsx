import type { Metadata } from "next";
import LedgerSettingsScreen from "@/components/view/ledger/LedgerSettingsScreen";

export const metadata: Metadata = { title: "분류 관리" };

export default function Page() {
  return <LedgerSettingsScreen />;
}
