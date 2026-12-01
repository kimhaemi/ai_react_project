"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useStoredValue } from "@/hooks";

const DESKTOP_QUERY = "(min-width: 768px)";
/** 접힌 메뉴에 마우스를 올린 뒤 펼쳐지기까지 / 벗어난 뒤 접히기까지 (ms) */
const PEEK_OPEN_DELAY = 120;
const PEEK_CLOSE_DELAY = 250;

/**
 * 공통 레이아웃: 상단 헤더 + 왼쪽 메뉴.
 * - PC(768px 이상): 햄버거 버튼으로 메뉴를 아이콘만 보이게 접기/펼치기 (상태는 브라우저에 기억)
 *   접힌 상태에서 마우스를 올리면(또는 키보드 포커스) 메뉴가 잠시 펼쳐짐
 * - 모바일: 햄버거 버튼으로 메뉴가 왼쪽에서 밀려 나옴
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const [stored, setStored] = useStoredValue("sidebar.collapsed");
  const collapsed = stored === "1";
  const [peek, setPeek] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const peekTimer = useRef(0);

  const expanded = !collapsed || peek;

  const schedulePeek = (next: boolean) => {
    window.clearTimeout(peekTimer.current);
    if (!collapsed) return;
    peekTimer.current = window.setTimeout(() => setPeek(next), next ? PEEK_OPEN_DELAY : PEEK_CLOSE_DELAY);
  };

  useEffect(() => () => window.clearTimeout(peekTimer.current), []);

  // 모바일 메뉴: Esc 로 닫기
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const toggleMenu = () => {
    if (window.matchMedia(DESKTOP_QUERY).matches) {
      window.clearTimeout(peekTimer.current);
      setPeek(false);
      setStored(collapsed ? null : "1");
    } else {
      setMobileOpen((v) => !v);
    }
  };

  // 스타일: src/css/common/layout.css
  return (
    <div className="app-shell">
      <Header onToggleMenu={toggleMenu} mobileMenuOpen={mobileOpen} desktopCollapsed={collapsed} />
      <div className="app-shell__body">
        {/* PC 메뉴: 바깥 칸은 본문을 밀어내는 폭, 안쪽 aside 는 펼쳐질 때(마우스 올림) 본문 위로 겹쳐서 보임 */}
        <div className={cn("app-sidebar-slot", collapsed && "app-sidebar-slot--collapsed")}>
          <aside
            onMouseEnter={() => schedulePeek(true)}
            onMouseLeave={() => schedulePeek(false)}
            onFocus={() => schedulePeek(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) schedulePeek(false);
            }}
            className={cn("app-sidebar", !expanded && "app-sidebar--compact", collapsed && peek && "app-sidebar--peek")}
          >
            <Sidebar compact={!expanded} />
          </aside>
        </div>

        {/* 모바일 메뉴: 항상 그려 두고 밀어 넣기/빼기 */}
        <div
          className={cn("app-drawer", mobileOpen && "app-drawer--open")}
          aria-hidden={!mobileOpen}
          inert={!mobileOpen}
        >
          <div
            className="app-drawer__backdrop"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="app-drawer__panel"
          >
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>

        <div className="app-main">{children}</div>
      </div>
    </div>
  );
}
