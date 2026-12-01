import { Skeleton, SkeletonGrid, SkeletonScreen } from "@/components/ui";
import "@/css/screens/ledger.css";

/** 내역 표 자리 (첫 조회 중에 그리드 대신 표시) */
export function LedgerGridSkeleton() {
  return <SkeletonGrid rows={12} columns={7} className="ledger__grid-skeleton" />;
}

function TotalsSkeleton() {
  return (
    <div className="ledger-totals">
      {[0, 1, 2].map((i) => (
        <div key={i} className="ledger-totals__item">
          <Skeleton h={14} w={40} />
          <Skeleton h={24} w={120} />
        </div>
      ))}
    </div>
  );
}

/** 가계부 › 내역 입력 화면을 불러오는 동안 */
export default function LedgerSkeleton() {
  return (
    <SkeletonScreen className="page">
      <Skeleton h={32} w={128} className="page__title-skeleton" />
      <div className="ledger">
        <div className="ledger__toolbar">
          <Skeleton h={32} w={220} />
          <div className="ledger__toolbar-right">
            {[72, 72, 72, 56].map((w, i) => (
              <Skeleton key={i} h={36} w={w} />
            ))}
          </div>
        </div>
        <TotalsSkeleton />
        <LedgerGridSkeleton />
      </div>
    </SkeletonScreen>
  );
}

/** 가계부 › 월별 요약 / 분류 관리 화면을 불러오는 동안 */
export function LedgerPanelSkeleton() {
  return (
    <SkeletonScreen className="page">
      <Skeleton h={32} w={128} className="page__title-skeleton" />
      <div className="ledger">
        <Skeleton h={32} w={220} />
        <TotalsSkeleton />
        <SkeletonGrid rows={12} columns={4} />
      </div>
    </SkeletonScreen>
  );
}
