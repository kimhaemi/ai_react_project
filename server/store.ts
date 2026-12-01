import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Notice } from "@/types/notice";
import { DEFAULT_LEDGER_SETTINGS, type LedgerBook } from "@/types/ledger";
import { env } from "./env";

/** JSON 파일 읽기. 파일이 없으면 null */
async function readJson(file: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(file, "utf-8"));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

/** JSON 파일 쓰기. 임시 파일에 먼저 쓰고 교체해서, 쓰다가 끊겨도 JSON 이 깨지지 않도록 함 */
async function writeJson(file: string, data: unknown): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(data, null, 2) + "\n", "utf-8");
  await rename(tmp, file);
}

// ---------- 공지사항 ----------
export async function readNotices(): Promise<Notice[]> {
  const parsed = await readJson(env.noticeDataFile);
  return Array.isArray(parsed) ? (parsed as Notice[]) : [];
}

export function writeNotices(notices: Notice[]): Promise<void> {
  return writeJson(env.noticeDataFile, notices);
}

// ---------- 가계부 ----------
/** 가계부 전체. 파일이 없거나 항목이 빠져 있으면 기본값으로 채움 */
export async function readLedger(): Promise<LedgerBook> {
  const parsed = ((await readJson(env.ledgerDataFile)) ?? {}) as Partial<LedgerBook>;
  return {
    settings: { ...DEFAULT_LEDGER_SETTINGS, ...parsed.settings },
    entries: Array.isArray(parsed.entries) ? parsed.entries : [],
  };
}

export function writeLedger(book: LedgerBook): Promise<void> {
  return writeJson(env.ledgerDataFile, book);
}

// 여러 요청이 동시에 와도 읽기-수정-쓰기가 섞이지 않도록 순차 처리
let queue: Promise<unknown> = Promise.resolve();
export function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}
