import { Skeleton, SkeletonGrid, SkeletonScreen } from "@/components/ui";
import "@/css/screens/notice.css";

/** 공지사항 목록 표 자리 (첫 조회 중에 그리드 대신 표시) */
export function NoticeGridSkeleton() {
  return <SkeletonGrid rows={12} columns={6} className="notice__grid-skeleton" />;
}

/** 공지사항 화면을 불러오는 동안 보이는 스켈레톤 */
export default function NoticeSkeleton() {
  return (
    <SkeletonScreen className="page">
      <Skeleton h={32} w={128} className="notice__title" />
      <div className="notice">
        {/* 검색 영역 */}
        <div className="search-box">
          <div className="search-box__grid search-box__grid--cols-2">
            {[0, 1].map((i) => (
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
        {/* 건수 + 버튼 */}
        <div className="notice__toolbar">
          <Skeleton h={16} w={80} />
          <Skeleton h={32} w={64} />
          <div className="notice__toolbar-right">
            <Skeleton h={32} w={80} />
            <Skeleton h={32} w={64} />
          </div>
        </div>
        <NoticeGridSkeleton />
      </div>
    </SkeletonScreen>
  );
}
