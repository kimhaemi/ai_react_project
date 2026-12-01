import { Skeleton, SkeletonScreen } from "@/components/ui";
import "@/css/screens/login.css";

/** 로그인 화면을 불러오는 동안 보이는 스켈레톤 */
export default function LoginSkeleton() {
  return (
    <SkeletonScreen className="login">
      <div className="login__inner">
        <div className="login__head">
          <Skeleton size={48} className="login__logo-skeleton" />
          <Skeleton h={28} w={160} />
          <Skeleton h={16} w={224} />
        </div>
        <div className="login__card">
          <div className="login__form">
            {[0, 1].map((i) => (
              <div key={i} className="login__field">
                <Skeleton h={16} w={56} />
                <Skeleton h={40} />
              </div>
            ))}
            <Skeleton h={16} w={112} />
            <Skeleton h={40} className="login__submit-skeleton" />
          </div>
          <Skeleton h={12} w={96} className="login__divider-skeleton" />
          <div className="login__socials">
            {[0, 1, 2].map((i) => (
              <div key={i} className="login__social">
                <Skeleton size={48} round />
                <Skeleton h={12} w={40} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonScreen>
  );
}
