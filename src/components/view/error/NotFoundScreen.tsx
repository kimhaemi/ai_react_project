"use client";

import Link from "next/link";
import { useI18n } from "@/hooks";
import "@/css/screens/not-found.css";

export default function NotFoundScreen() {
  const { t } = useI18n();
  return (
    <main className="not-found">
      <p className="not-found__code">404</p>
      <h1 className="not-found__title">{t("page.notFound.title")}</h1>
      <p className="not-found__desc">{t("page.notFound.desc")}</p>
      <Link href="/" className="not-found__home">
        {t("page.notFound.home")}
      </Link>
    </main>
  );
}
