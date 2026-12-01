"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { useUI } from "@/hooks";
import { ledgerApi } from "@/lib/api/ledger";
import type { LedgerSettings } from "@/types/ledger";
import { LedgerPanelSkeleton } from "./LedgerSkeleton";
import "@/css/screens/ledger.css";

const errorMessage = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

const GROUPS: { key: keyof LedgerSettings; title: string }[] = [
  { key: "expenseCategories", title: "지출 분류" },
  { key: "incomeCategories", title: "수입 분류" },
  { key: "paymentMethods", title: "결제 수단" },
];

/** 이름 목록 하나 (추가 / 삭제 / 순서 바꾸기) */
function NameList({ title, items, onChange }: { title: string; items: string[]; onChange: (items: string[]) => void }) {
  const [text, setText] = useState("");
  const name = text.trim();
  const duplicate = items.includes(name);

  const add = () => {
    if (!name || duplicate) return;
    onChange([...items, name]);
    setText("");
  };
  const move = (i: number, d: number) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <section className="ledger-panel">
      <h2 className="ledger-panel__title">
        {title} <span className="ledger-panel__count">{items.length}</span>
      </h2>
      <ul className="ledger-names">
        {items.map((item, i) => (
          <li key={item} className="ledger-names__item">
            <span className="ledger-names__text">{item}</span>
            <Button size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`${item} 위로`}>
              ↑
            </Button>
            <Button size="sm" variant="ghost" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`${item} 아래로`}>
              ↓
            </Button>
            <Button size="sm" variant="ghost" className="ledger-names__delete" onClick={() => onChange(items.filter((v) => v !== item))}>
              삭제
            </Button>
          </li>
        ))}
      </ul>
      <form
        className="ledger-names__add"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <input
          className="control control--sm"
          value={text}
          maxLength={30}
          placeholder="새 이름"
          aria-label={`${title} 추가`}
          onChange={(e) => setText(e.target.value)}
        />
        <Button type="submit" size="sm" variant="secondary" disabled={!name || duplicate}>
          추가
        </Button>
      </form>
      {duplicate && <p className="ledger-names__msg">이미 있는 이름입니다.</p>}
    </section>
  );
}

/** 가계부 › 분류 관리 (수입·지출 분류, 결제 수단) */
export default function LedgerSettingsScreen() {
  const [settings, setSettings] = useState<LedgerSettings | null>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ui = useUI();

  useEffect(() => {
    ledgerApi
      .settings()
      .then(setSettings)
      .catch((e) => setError(errorMessage(e, "분류 목록을 불러오지 못했습니다.")));
  }, []);

  if (error) {
    return (
      <main className="page">
        <h1 className="page__title">분류 관리</h1>
        <div role="alert" className="ledger__error">
          <span className="ledger__error-text">{error}</span>
        </div>
      </main>
    );
  }
  if (!settings) return <LedgerPanelSkeleton />;

  const change = (key: keyof LedgerSettings, items: string[]) => {
    setSettings({ ...settings, [key]: items });
    setDirty(true);
  };

  const save = async () => {
    const result = await ui.run(() => ledgerApi.saveSettings(settings), { loading: true, success: "분류를 저장했습니다." });
    if (!result) return;
    setSettings(result);
    setDirty(false);
  };

  return (
    <main className="page">
      <h1 className="page__title">분류 관리</h1>
      <p className="page__desc">가계부 내역에서 고를 수 있는 분류와 결제 수단입니다. 이름을 지워도 이미 입력한 내역은 그대로 남습니다.</p>
      <div className="ledger">
        <div className="ledger__toolbar">
          {dirty && <em className="ledger__dirty">저장 안 됨</em>}
          <div className="ledger__toolbar-right">
            <Button onClick={save} disabled={!dirty}>
              저장
            </Button>
          </div>
        </div>
        <div className="ledger__columns ledger__columns--3">
          {GROUPS.map((g) => (
            <NameList key={g.key} title={g.title} items={settings[g.key]} onChange={(items) => change(g.key, items)} />
          ))}
        </div>
      </div>
    </main>
  );
}
