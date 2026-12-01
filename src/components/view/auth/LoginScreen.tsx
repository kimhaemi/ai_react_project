"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { type SocialProvider } from "@/components/auth/AuthProvider";
import { GoogleIcon, KakaoIcon, NaverIcon } from "@/components/auth/SocialIcons";
import LanguageSelect from "@/components/layout/LanguageSelect";
import { LogoIcon } from "@/components/layout/icons";
import type { MessageKey } from "@/i18n/dictionaries";
import { useAuth, useI18n, useStoredValue } from "@/hooks";
import "@/css/screens/login.css";

const SOCIALS: {
  provider: SocialProvider;
  labelKey: MessageKey;
  Icon: (p: { className?: string }) => React.ReactNode;
}[] = [
  { provider: "google", labelKey: "social.google", Icon: GoogleIcon },
  { provider: "kakao", labelKey: "social.kakao", Icon: KakaoIcon },
  { provider: "naver", labelKey: "social.naver", Icon: NaverIcon },
];

/** 로그인 후 돌아갈 경로 (?redirect=). 외부 주소로는 이동하지 않도록 내부 경로만 허용 */
function getRedirectTarget() {
  const target = new URLSearchParams(window.location.search).get("redirect");
  return target && target.startsWith("/") && !target.startsWith("//") && target !== "/login" ? target : "/";
}

export default function LoginScreen() {
  const { t } = useI18n();
  const { user, login, loginWithSocial } = useAuth();
  const router = useRouter();
  const [savedId, setSavedId] = useStoredValue("login.savedId");

  // 사용자가 직접 입력하기 전까지는 저장된 아이디를 보여줌
  const [idInput, setIdInput] = useState<string | null>(null);
  const [rememberInput, setRememberInput] = useState<boolean | null>(null);
  const id = idInput ?? savedId ?? "";
  const remember = rememberInput ?? savedId != null;

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"local" | SocialProvider | null>(null);

  // 로그인되면(이미 로그인된 상태 포함) 원래 페이지로 이동
  useEffect(() => {
    if (user) router.replace(getRedirectTarget());
  }, [user, router]);

  const submit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id.trim() || !password) return setError(t("login.required"));
    setError(null);
    setPending("local");
    try {
      setSavedId(remember ? id.trim() : null);
      await login(id.trim(), password);
    } catch {
      setError(t("login.failed"));
      setPending(null);
    }
  };

  const social = async (provider: SocialProvider) => {
    setError(null);
    setPending(provider);
    try {
      await loginWithSocial(provider);
    } catch {
      setError(t("login.failed"));
      setPending(null);
    }
  };

  return (
    <main className="login">
      <LanguageSelect className="login__lang" />

      <div className="login__inner">
        <div className="login__head">
          <Link href="/" aria-label={t("login.backHome")}>
            <LogoIcon className="login__logo" />
          </Link>
          <h1 className="login__title">{t("app.name")}</h1>
          <p className="login__subtitle">{t("login.subtitle")}</p>
        </div>

        <div className="login__card">
          <form onSubmit={submit} className="login__form" noValidate>
            <label className="login__field">
              {t("login.id")}
              <input
                autoFocus
                autoComplete="username"
                value={id}
                onChange={(e) => setIdInput(e.target.value)}
                placeholder={t("login.idPlaceholder")}
                className="login__input"
              />
            </label>
            <label className="login__field">
              {t("login.password")}
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("login.passwordPlaceholder")}
                className="login__input"
              />
            </label>

            <label className="login__remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRememberInput(e.target.checked)}
                className="login__checkbox"
              />
              {t("login.remember")}
            </label>

            {error && (
              <p role="alert" className="login__error">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending !== null}
              className="login__submit"
            >
              {pending === "local" ? t("login.submitting") : t("login.submit")}
            </button>
          </form>

          <div className="login__divider">
            <span className="login__divider-line" />
            {t("login.social")}
            <span className="login__divider-line" />
          </div>

          <ul className="login__socials">
            {SOCIALS.map(({ provider, labelKey, Icon }) => {
              const label = t("login.with", { provider: t(labelKey) });
              return (
                <li key={provider} className="login__social">
                  <button
                    type="button"
                    onClick={() => social(provider)}
                    disabled={pending !== null}
                    aria-label={label}
                    title={label}
                    className={`login__social-btn login__social-btn--${provider}`}
                  >
                    <Icon className="icon-lg" />
                  </button>
                  <span className="login__social-name">{t(labelKey)}</span>
                </li>
              );
            })}
          </ul>

          <p className="login__hint">{t("login.hint")}</p>
        </div>

        <p className="login__back">
          <Link href="/" className="login__back-link">
            {t("login.backHome")}
          </Link>
        </p>
      </div>
    </main>
  );
}
