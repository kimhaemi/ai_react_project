"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { MENU, findActiveTrail, type MenuItem } from "@/config/menu";
import { cn } from "@/lib/cn";
import { ChevronIcon, MenuItemIcon } from "./icons";
import { useI18n } from "@/hooks";

// 스타일: src/css/common/layout.css (depth 별 들여쓰기/글자는 .side-menu__row--depth-N)

/**
 * 왼쪽 메뉴 (3depth)
 * @param compact 접힌 상태(아이콘만). 하위 메뉴는 닫고 글자는 숨김
 */
export default function Sidebar({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  const pathname = usePathname();
  const activeTrail = useMemo(() => findActiveTrail(pathname), [pathname]);
  const activeId = activeTrail.at(-1);
  // 사용자가 직접 열고 닫은 상태. 건드리지 않은 메뉴는 현재 페이지의 상위 메뉴만 펼침
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  const isOpen = (id: string) => !compact && (toggled[id] ?? activeTrail.includes(id));
  const toggle = (id: string) => setToggled((s) => ({ ...s, [id]: !(s[id] ?? activeTrail.includes(id)) }));

  return (
    // 폭을 고정해 두고 바깥(aside)이 잘라서 보여줌 → 접힐 때 글자가 줄바꿈되며 흔들리지 않음
    <nav className={cn("side-menu", compact && "side-menu--compact")} aria-label="Main">
      <MenuList
        items={MENU}
        depth={0}
        activeId={activeId}
        activeTrail={activeTrail}
        isOpen={isOpen}
        toggle={toggle}
        onNavigate={onNavigate}
        compact={compact}
      />
    </nav>
  );
}

interface MenuListProps {
  items: MenuItem[];
  depth: number;
  activeId?: string;
  activeTrail: string[];
  isOpen: (id: string) => boolean;
  toggle: (id: string) => void;
  onNavigate?: () => void;
  compact: boolean;
}

function MenuList({ items, depth, activeId, activeTrail, isOpen, toggle, onNavigate, compact }: MenuListProps) {
  const { t } = useI18n();

  return (
    <ul className="side-menu__list">
      {items.map((item) => {
        const hasChildren = !!item.children?.length;
        const open = hasChildren && isOpen(item.id);
        const active = item.id === activeId;
        // 현재 페이지의 상위 메뉴 (접힌 상태에서도 어느 묶음인지 보이도록 강조)
        const inTrail = !active && activeTrail.includes(item.id);
        const label = t(item.labelKey);

        const row = cn(
          "side-menu__row",
          `side-menu__row--depth-${Math.min(depth, 2)}`,
          active && "side-menu__row--active",
          inTrail && "side-menu__row--trail",
        );
        const content = (
          <>
            {item.icon && (
              <MenuItemIcon name={item.icon} className="side-menu__icon" />
            )}
            <span className="side-menu__label">{label}</span>
          </>
        );

        return (
          <li key={item.id}>
            {hasChildren ? (
              <button
                type="button"
                className={row}
                aria-expanded={open}
                title={compact ? label : undefined}
                onClick={() => toggle(item.id)}
              >
                {content}
                <ChevronIcon className={cn("side-menu__chevron", open && "side-menu__chevron--open")} />
              </button>
            ) : (
              <Link
                href={item.href ?? "#"}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                title={compact ? label : undefined}
                className={row}
              >
                {content}
              </Link>
            )}
            {hasChildren && (
              // 하위 메뉴 높이 애니메이션 (grid-rows 0fr ↔ 1fr). 닫혀 있으면 inert 로 Tab 이동에서 제외
              <div
                className={cn("side-menu__sub", open && "side-menu__sub--open")}
                inert={!open}
              >
                <div className="side-menu__sub-clip">
                  <div className="side-menu__sub-inner">
                    <MenuList
                      items={item.children!}
                      depth={depth + 1}
                      activeId={activeId}
                      activeTrail={activeTrail}
                      isOpen={isOpen}
                      toggle={toggle}
                      onNavigate={onNavigate}
                      compact={compact}
                    />
                  </div>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
