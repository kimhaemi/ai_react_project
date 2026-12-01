"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";

type Length = number | string;
const len = (v?: Length) => (typeof v === "number" ? `${v}px` : v);

export interface SkeletonProps {
  /** 너비 (숫자 = px, 문자열 = CSS 값. 예: 120, "60%"). 기본 100% */
  w?: Length;
  /** 높이 (숫자 = px, 문자열 = CSS 값). 기본 1rem */
  h?: Length;
  /** 정사각형 크기 (w, h 를 한 번에) */
  size?: Length;
  /** 동그라미 */
  round?: boolean;
  /** 여백 등 화면별 추가 스타일 (src/css/screens/*.css) */
  className?: string;
  style?: CSSProperties;
}

// 스타일: src/css/common/components/skeleton.css

/** 내용 자리를 표시하는 회색 블록 (쉬머 효과) */
export function Skeleton({ w, h, size, round, className, style }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn("skeleton", round && "skeleton--round", className)}
      style={{ width: len(size ?? w), height: len(size ?? h), ...style }}
    />
  );
}

/** 여러 줄 글 자리. 마지막 줄은 짧게 */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("skeleton-text", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} h={14} w={i === lines - 1 && lines > 1 ? "60%" : "100%"} />
      ))}
    </div>
  );
}

/** 흰 카드 틀 (제목 + 본문 자리) */
export function SkeletonCard({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <div aria-hidden className={cn("skeleton-card", className)}>
      {children ?? (
        <>
          <Skeleton className="skeleton-card__title" h={20} w="33%" />
          <SkeletonText />
        </>
      )}
    </div>
  );
}

/** 표(그리드) 자리: 머리줄 + 행 */
export function SkeletonGrid({ rows = 8, columns = 5, className }: { rows?: number; columns?: number; className?: string }) {
  const cols = { gridTemplateColumns: `2rem repeat(${columns - 1}, minmax(0, 1fr))` };
  return (
    <div aria-hidden className={cn("skeleton-grid", className)}>
      <div className="skeleton-grid__head" style={cols}>
        {Array.from({ length: columns }, (_, c) => (c === 0 ? <Skeleton key={c} size={16} /> : <Skeleton key={c} h={14} w="66%" />))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="skeleton-grid__row" style={cols}>
          {Array.from({ length: columns }, (_, c) =>
            // 칸마다 길이를 조금씩 달리해서 실제 글처럼 보이게
            c === 0 ? <Skeleton key={c} size={16} /> : <Skeleton key={c} h={14} w={`${55 + ((r * 7 + c * 13) % 40)}%`} />,
          )}
        </div>
      ))}
    </div>
  );
}

/** 목록 자리: 한 줄에 글(+작은 설명) + 오른쪽 버튼 */
export function SkeletonList({ rows = 3, meta = false, actions = 1, className }: { rows?: number; meta?: boolean; actions?: number; className?: string }) {
  return (
    <ul aria-hidden className={cn("skeleton-list", className)}>
      {Array.from({ length: rows }, (_, r) => (
        <li key={r} className="skeleton-list__row">
          <div className="skeleton-list__text">
            <Skeleton h={14} w={`${45 + ((r * 17) % 35)}%`} />
            {meta && <Skeleton h={12} w={128} />}
          </div>
          {Array.from({ length: actions }, (_, a) => (
            <Skeleton key={a} h={32} w={56} />
          ))}
        </li>
      ))}
    </ul>
  );
}

/**
 * 화면 전체 스켈레톤을 감싸는 틀.
 * 화면 읽기 프로그램에는 "불러오는 중" 으로 알려줌.
 */
export function SkeletonScreen({ className, children }: { className?: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{t("ui.skeleton")}</span>
      {children}
    </div>
  );
}
