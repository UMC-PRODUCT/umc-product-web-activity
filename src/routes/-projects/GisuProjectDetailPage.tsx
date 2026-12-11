import { SegmentedControl } from '@umc-product/react';

import {
  getGisuProjectIntroImages,
  type GisuProjectAwardEntry,
  GisuProjectDetailHeader,
  GisuProjectDetailInfo,
  GisuProjectImageStack,
} from '@/features/gisu-projects';

export type GisuProjectDetailTab = 'intro' | 'detail';

const TABS: { value: GisuProjectDetailTab; label: string }[] = [
  { value: 'intro', label: '프로젝트 소개' },
  { value: 'detail', label: '프로젝트 상세정보' },
];

type GisuProjectDetailPageProps = {
  project: GisuProjectAwardEntry;
  tab: GisuProjectDetailTab;
  onTabChange: (tab: GisuProjectDetailTab) => void;
};

// 기수별 프로젝트 상세 (수상작). 구성은 브랜드 팀 프로젝트 상세와 같음
// 헤더 + 탭(프로젝트 소개: 소개 이미지 / 프로젝트 상세정보: 흐름 · 기능 · 스택 · 디자인 이미지)
const GisuProjectDetailPage = ({ project, tab, onTabChange }: GisuProjectDetailPageProps) => {
  const { brandProjectId, title } = project;
  const tabLabel = TABS.find(({ value }) => value === tab)?.label ?? '';

  return (
    <main className="flex flex-1 flex-col bg-teal-grey-50 px-5 pt-12 pb-20 md:px-16">
      <GisuProjectDetailHeader project={project} tabLabel={tabLabel} />
      <div className="mt-8 px-3">
        <SegmentedControl
          items={TABS}
          value={tab}
          onValueChange={onTabChange}
          aria-label="프로젝트 정보"
        />
        {/* 피그마: 소개 이미지는 탭 아래 16, 상세정보 패널은 탭에 바로 붙음 */}
        {tab === 'intro' ? (
          <GisuProjectImageStack
            images={getGisuProjectIntroImages(brandProjectId)}
            label={`${title} 소개 이미지`}
            eagerFirst
            className="mt-4"
          />
        ) : (
          <GisuProjectDetailInfo brandProjectId={brandProjectId} title={title} />
        )}
      </div>
    </main>
  );
};

export default GisuProjectDetailPage;
