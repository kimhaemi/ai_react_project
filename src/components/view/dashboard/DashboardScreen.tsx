"use client";

import { useI18n } from "@/hooks";

export default function DashboardScreen() {
  const { t } = useI18n();
  return (
    <main className="page">
      <h1 className="page__title">{t("menu.dashboard")}</h1>
      <p className="page__desc">{t("page.dashboard.welcome")}</p>
    </main>
  );
}
