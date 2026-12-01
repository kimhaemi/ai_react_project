import type { LedgerEntry, LedgerSettings, LedgerSummary } from "@/types/ledger";
import { api } from "./client";

export const ledgerApi = {
  /** 한 달 내역. month: YYYY-MM */
  entries: (month: string) => api.get<LedgerEntry[]>("/ledger/entries", { params: { month } }).then((r) => r.data),
  /** 한 달 내역을 통째로 저장 (그 달의 기존 내역은 이 목록으로 바뀜) */
  saveEntries: (month: string, entries: LedgerEntry[]) =>
    api.put<LedgerEntry[]>("/ledger/entries", { entries }, { params: { month } }).then((r) => r.data),
  summary: (year: number) => api.get<LedgerSummary>("/ledger/summary", { params: { year } }).then((r) => r.data),
  settings: () => api.get<LedgerSettings>("/ledger/settings").then((r) => r.data),
  saveSettings: (settings: LedgerSettings) => api.put<LedgerSettings>("/ledger/settings", settings).then((r) => r.data),
};
