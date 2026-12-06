import { Skeleton } from '@umc-product/react';

import { GISU_PROJECT_GRID_CLASS } from './gisuProjectGrid';

// 피그마 2. Skeleton: 썸네일 + 제목 · 소개 두 줄 · 기수와 파트 줄 모양의 회색 막대
const SkeletonCard = () => (
  <div
    aria-hidden
    className="flex flex-col overflow-hidden rounded-xl bg-white shadow-drop-neutral-2"
  >
    <Skeleton width="100%" height="auto" className="aspect-[2/1] rounded-none" />
    <div className="flex flex-col gap-3 px-5 py-6">
      <div className="flex flex-col gap-2.5">
        <Skeleton width="45%" height={22} />
        <div className="flex flex-col gap-1.5">
          <Skeleton width="100%" height={16} />
          <Skeleton width="100%" height={16} />
        </div>
      </div>
      <Skeleton width="60%" height={16} />
    </div>
  </div>
);

const GisuProjectSkeleton = ({ count }: { count: number }) => (
  <div role="status" aria-label="프로젝트 목록을 불러오는 중" className={GISU_PROJECT_GRID_CLASS}>
    {Array.from({ length: count }, (_, index) => (
      <SkeletonCard key={index} />
    ))}
  </div>
);

export default GisuProjectSkeleton;
