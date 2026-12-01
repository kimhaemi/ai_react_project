import { Fragment } from "react";
import { Skeleton, SkeletonCard, SkeletonGrid, SkeletonList, SkeletonScreen, SkeletonText } from "@/components/ui";
import { cn } from "@/lib/cn";
import "@/css/screens/ui-demo/demo.css";
import "@/css/screens/ui-demo/demo-skeleton.css";

/** 예시 섹션 본문 모양 */
type Body =
  | "buttons" // 버튼 여러 개
  | "fields2" // 입력칸 2열
  | "fields3" // 입력칸 3열
  | "choices" // 체크박스·라디오 묶음
  | "calendar" // 달력 + 값
  | "rangeCalendar" // 두 달 달력
  | "pickers" // 날짜 선택칸 2열
  | "chart" // 차트
  | "grid" // 표
  | "map" // 버튼 줄 + 지도
  | "tree" // 트리 2개
  | "upload" // 끌어다 놓기 영역
  | "list" // 파일 목록
  | "search" // 검색 영역
  | "text"; // 짧은 안내 글

interface Section {
  body: Body;
  /** 아래 코드 예시 영역 (기본 있음) */
  code?: boolean;
}

/** 배열 안에 배열을 넣으면 넓은 화면에서 2열로 배치 */
type Layout = (Section | Section[])[];

const s = (body: Body, code = true): Section => ({ body, code });

/** 화면(라우트)별 스켈레톤 모양 — 실제 예시 화면의 섹션 순서와 맞춤 */
export const DEMO_LAYOUTS = {
  button: [s("buttons"), s("buttons"), s("buttons")],
  calendar: [s("calendar"), s("pickers")],
  chart: [s("chart"), s("chart"), [s("chart"), s("chart"), s("chart")]],
  checkbox: [s("choices"), s("choices"), s("choices")],
  "date-range": [s("rangeCalendar"), s("pickers")],
  dialog: [s("buttons"), s("buttons"), s("buttons")],
  "file-download": [s("list"), s("buttons")],
  "file-upload": [s("upload"), s("buttons"), s("upload"), s("list", false)],
  grid: [s("grid")],
  input: [s("fields2"), s("fields3"), s("fields3")],
  map: [s("map"), s("map")],
  "map-compare": [s("map", false), s("grid", false)],
  radio: [s("choices"), s("choices"), s("buttons")],
  "search-box": [s("search"), s("text", false)],
  select: [s("fields2"), s("fields2"), s("fields2"), s("fields3")],
  toast: [s("buttons"), s("buttons")],
  tree: [s("tree"), s("tree")],
  "use-ui": [s("buttons"), s("buttons"), s("buttons")],
} satisfies Record<string, Layout>;

export type DemoSkeletonPage = keyof typeof DEMO_LAYOUTS;

function Field() {
  return (
    <div className="field">
      <Skeleton h={16} w={64} />
      <Skeleton h={36} />
    </div>
  );
}

function CalendarBox() {
  return (
    <div className="demo-box demo-sk__calendar">
      <div className="demo-sk__calendar-head">
        <Skeleton size={28} />
        <Skeleton h={20} w={112} />
        <Skeleton size={28} />
      </div>
      <div className="demo-sk__calendar-days">
        {Array.from({ length: 42 }, (_, i) => (
          <Skeleton key={i} round h="auto" className="demo-sk__day" />
        ))}
      </div>
    </div>
  );
}

function TreeBox() {
  const depth = [0, 1, 2, 2, 1, 0, 1, 1];
  return (
    <div className="demo-box demo-sk__tree">
      {depth.map((d, i) => (
        <div key={i} className="demo-sk__line" style={{ paddingLeft: d * 20 }}>
          <Skeleton size={16} />
          <Skeleton h={14} w={`${30 + ((i * 13) % 30)}%`} />
        </div>
      ))}
    </div>
  );
}

function SectionBody({ body }: { body: Body }) {
  switch (body) {
    case "buttons":
      return (
        <div className="demo-row">
          {[24, 28, 24, 20, 24].map((w, i) => (
            <Skeleton key={i} h={36} w={w * 4} />
          ))}
        </div>
      );
    case "fields2":
    case "fields3":
      return (
        <div className={cn("demo-grid", body === "fields2" ? "demo-grid--2" : "demo-grid--3")}>
          {Array.from({ length: body === "fields2" ? 2 : 3 }, (_, i) => (
            <Field key={i} />
          ))}
        </div>
      );
    case "choices":
      return (
        <div className="demo-stack">
          <Skeleton h={16} w={96} />
          <div className="choice-group">
            {[16, 20, 14, 18].map((w, i) => (
              <div key={i} className="demo-sk__line">
                <Skeleton size={16} />
                <Skeleton h={14} w={w * 4} />
              </div>
            ))}
          </div>
        </div>
      );
    case "calendar":
      return (
        <div className="demo-row demo-row--loose">
          <CalendarBox />
          <Skeleton h={32} w={192} />
        </div>
      );
    case "rangeCalendar":
      return (
        <div className="demo-box demo-sk__range">
          <CalendarBox />
          <div className="demo-sk__second">
            <CalendarBox />
          </div>
        </div>
      );
    case "pickers":
      return (
        <div className="demo-grid demo-grid--2">
          <Field />
          <Field />
        </div>
      );
    case "chart":
      return (
        <div>
          <Skeleton h={20} w={160} className="demo-sk__chart-title" />
          <div className="demo-sk__chart">
            {[45, 70, 55, 85, 60, 75, 50, 90].map((h, i) => (
              <Skeleton key={i} h={`${h}%`} className="demo-sk__bar" />
            ))}
          </div>
          <div className="demo-sk__legend">
            <Skeleton h={12} w={64} />
            <Skeleton h={12} w={64} />
          </div>
        </div>
      );
    case "map":
      return (
        <div className="demo-stack">
          <div className="demo-row">
            <Skeleton h={32} w={80} />
            <Skeleton h={32} w={80} />
            <Skeleton h={32} w={80} />
          </div>
          <Skeleton h={320} />
        </div>
      );
    case "grid":
      return (
        <div className="demo-stack">
          <div className="demo-row">
            <Skeleton h={32} w={80} />
            <Skeleton h={32} w={80} />
          </div>
          <SkeletonGrid rows={6} columns={5} />
        </div>
      );
    case "tree":
      return (
        <div className="demo-grid demo-grid--loose demo-grid--2">
          <TreeBox />
          <TreeBox />
        </div>
      );
    case "upload":
      return (
        <div className="demo-sk__upload">
          <Skeleton size={40} round />
          <Skeleton h={16} w={224} className="demo-sk__shrink" />
          <Skeleton h={12} w={160} />
        </div>
      );
    case "list":
      return <SkeletonList rows={3} meta />;
    case "search":
      return (
        <div className="search-box">
          <div className="search-box__grid search-box__grid--cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="search-box__item">
                <div className="search-box__label">
                  <Skeleton h={14} w={48} />
                </div>
                <div className="search-box__control">
                  <Skeleton h={36} />
                </div>
              </div>
            ))}
          </div>
          <div className="search-box__buttons">
            <Skeleton h={32} w={64} />
            <Skeleton h={32} w={64} />
          </div>
        </div>
      );
    case "text":
      return <SkeletonText lines={2} className="demo-max-md" />;
  }
}

function SectionSkeleton({ body, code = true }: Section) {
  return (
    <SkeletonCard className="demo-section">
      <div className="demo-section__head">
        <Skeleton h={20} w={144} />
        <Skeleton h={14} w={256} className="demo-sk__section-desc" />
      </div>
      <div className="demo-section__body">
        <SectionBody body={body} />
      </div>
      {code && (
        <div className="demo-section__code">
          <SkeletonText lines={2} className="demo-max-md" />
        </div>
      )}
    </SkeletonCard>
  );
}

/**
 * 공통 UI 예시 화면(DemoPage) 모양의 스켈레톤.
 * page 를 주면 그 화면의 섹션 구성대로, 없으면 기본 3섹션.
 */
export default function DemoSkeleton({ page }: { page?: DemoSkeletonPage }) {
  const layout: Layout = page ? DEMO_LAYOUTS[page] : [s("buttons"), s("buttons"), s("buttons")];
  return (
    <SkeletonScreen className="demo-page">
      <div>
        <Skeleton h={32} w={160} />
        <Skeleton h={16} className="demo-sk__page-desc" />
      </div>
      {layout.map((item, i) => (
        <Fragment key={i}>
          {Array.isArray(item) ? (
            <div className="demo-grid demo-grid--loose demo-grid--lg-2">
              {item.map((sec, j) => (
                <SectionSkeleton key={j} {...sec} />
              ))}
            </div>
          ) : (
            <SectionSkeleton {...item} />
          )}
        </Fragment>
      ))}
    </SkeletonScreen>
  );
}
