"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import MenuSearch from "./MenuSearch";
import LanguageSelect from "./LanguageSelect";
import { cn } from "@/lib/cn";
import { LogoIcon, UserIcon } from "./icons";
import { useAuth, useI18n } from "@/hooks";

interface HeaderProps {
  onToggleMenu: () => void;
  /** 모바일 메뉴가 열려 있으면 햄버거가 X 로 바뀜 */
  mobileMenuOpen: boolean;
  /** PC 메뉴가 접혀 있는지 */
  desktopCollapsed: boolean;
}

export default function Header({ onToggleMenu, mobileMenuOpen, desktopCollapsed }: HeaderProps) {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const pathname = usePathname();

  return (
    <header className="app-header">
      <button
        type="button"
        onClick={onToggleMenu}
        aria-label={t("header.menu")}
        aria-expanded={mobileMenuOpen || undefined}
        data-collapsed={desktopCollapsed || undefined}
        className="app-header__menu-btn"
      >
        <HamburgerIcon open={mobileMenuOpen} />
      </button>

      <Link href="/" className="app-header__brand">
        <LogoIcon />
        <span className="app-header__title">{t("app.name")}</span>
      </Link>

      <div className="app-header__search">
        <MenuSearch />
      </div>

      <div className="app-header__actions">
        <LanguageSelect />

        {user ? (
          <>
            <span className="app-header__user">
              <UserIcon />
              {t("header.welcome", { name: user.name })}
            </span>
            <button
              type="button"
              onClick={logout}
              className="app-header__btn"
            >
              {t("header.logout")}
            </button>
          </>
        ) : (
          <Link
            href={`/login?redirect=${encodeURIComponent(pathname)}`}
            className="app-header__btn app-header__btn--primary"
          >
            {t("header.login")}
          </Link>
        )}
      </div>

    </header>
  );
}

/**
 * 햄버거 아이콘: 마우스를 올리면 가운데 줄이 짧아지고, 열리면(모바일) X 로 바뀜
 * PC 에서 메뉴가 접혀 있으면 줄 길이가 엇갈려서 "펼칠 수 있음"을 표시
 */
function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <span className={cn("hamburger", open && "hamburger--open")} aria-hidden>
      <span className="hamburger__line hamburger__line--top" />
      <span className="hamburger__line hamburger__line--middle" />
      <span className="hamburger__line hamburger__line--bottom" />
    </span>
  );
}
