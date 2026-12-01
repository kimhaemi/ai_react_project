import { Skeleton, SkeletonScreen } from "@/components/ui";

/** 대시보드 화면을 불러오는 동안 보이는 스켈레톤 */
export default function DashboardSkeleton() {
  return (
    <SkeletonScreen className="page">
      <Skeleton h={32} w={160} className="page__title-skeleton" />
      <Skeleton h={16} className="page__desc-skeleton" />
    </SkeletonScreen>
  );
}
