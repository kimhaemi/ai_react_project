"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { flattenMenu } from "@/config/menu";
import { SearchIcon } from "./icons";
import { useI18n } from "@/hooks";

/** 헤더 검색바: 전체 메뉴(3depth 포함)를 이름으로 검색해서 이동 */
export default function MenuSearch() {
  const { t } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return flattenMenu()
      .map(({ item, trail }) => ({ href: item.href!, path: trail.map((m) => t(m.labelKey)) }))
      .filter((r) => r.path.join(" ").toLowerCase().includes(q))
      .slice(0, 8);
  }, [query, t]);

  const go = (href: string) => {
    router.push(href);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active].href);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showList = open && query.trim() !== "";

  return (
    <div className="menu-search">
      <SearchIcon className="menu-search__icon" />
      <input
        ref={inputRef}
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls="menu-search-results"
        aria-label={t("header.search")}
        placeholder={t("header.search")}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="menu-search__input"
      />
      {showList && (
        <ul
          id="menu-search-results"
          role="listbox"
          className="menu-search__list"
        >
          {results.length === 0 ? (
            <li className="menu-search__empty">{t("header.searchEmpty")}</li>
          ) : (
            results.map((r, i) => (
              <li
                key={r.href}
                role="option"
                aria-selected={i === active}
                // blur 보다 먼저 실행되도록 mousedown 사용
                onMouseDown={(e) => {
                  e.preventDefault();
                  go(r.href);
                }}
                onMouseEnter={() => setActive(i)}
                className={i === active ? "menu-search__item menu-search__item--active" : "menu-search__item"}
              >
                <span className="menu-search__name">{r.path.at(-1)}</span>
                {r.path.length > 1 && (
                  <span className="menu-search__path">{r.path.slice(0, -1).join(" › ")}</span>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
