import { PageHeader, Tag } from '@umc-product/react';

import type { GisuProjectAwardEntry } from '../../model/gisuProjectAwards';
import { GISU_PROJECT_AWARD_LABEL } from '../../model/gisuProjectFilters';

type GisuProjectDetailHeaderProps = {
  project: GisuProjectAwardEntry;
  tabLabel: string; // 보고 있는 탭 이름 (브레드크럼 마지막 칸)
};

// 브랜드 팀 상세 헤더 구성: 브레드크럼 + 이름 + 소개 + 수상 태그 · 기수 · 파트
const GisuProjectDetailHeader = ({ project, tabLabel }: GisuProjectDetailHeaderProps) => {
  const { title, description, award, generation, parts } = project;

  return (
    <header className="flex flex-col gap-2.5">
      <PageHeader
        breadcrumbs={[
          { label: '기수별 프로젝트', href: '/projects' },
          { label: title },
          { label: tabLabel },
        ]}
        title={title}
        description={description}
      />
      <div className="flex flex-wrap items-center gap-1.5 pl-3 text-body-3-medium text-neutral-medium-600 md:text-body-1-medium">
        <Tag variant="weak" color="brand" size="md" className="shrink-0">
          {GISU_PROJECT_AWARD_LABEL[award]}
        </Tag>
        <span>{generation}기</span>
        <span lang="en">{parts.join(' · ')}</span>
      </div>
    </header>
  );
};

export default GisuProjectDetailHeader;
