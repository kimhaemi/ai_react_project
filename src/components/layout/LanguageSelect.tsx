"use client";

import { LANGUAGES, type Lang } from "@/i18n/dictionaries";
import { GlobeIcon } from "./icons";
import { useI18n } from "@/hooks";

export default function LanguageSelect({ className = "" }: { className?: string }) {
  const { t, lang, setLang } = useI18n();
  return (
    <label className={`lang-select ${className}`}>
      <GlobeIcon />
      <span className="sr-only">{t("header.language")}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="lang-select__select"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}
