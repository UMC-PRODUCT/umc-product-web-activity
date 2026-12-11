import type { SelectOption } from '@umc-product/react';

import type {
  GisuGeneration,
  GisuProjectAward,
  GisuProjectFilterKey,
  GisuProjectFilterValues,
} from './types';

export const INITIAL_GISU_PROJECT_FILTERS: GisuProjectFilterValues = {
  generation: [],
  award: [],
};

export const GISU_PROJECT_AWARD_LABEL: Record<GisuProjectAward, string> = {
  GRAND: '대상',
  EXCELLENCE: '최우수상',
  MERIT: '우수상',
};

export type GisuProjectFilter = {
  key: GisuProjectFilterKey;
  label: string;
  options: SelectOption[];
  multiple?: boolean;
  showAllSelected?: boolean;
};

// 피그마 "기수별 프로젝트 목록_ 메뉴 드롭다운 케이스 정리": 기수는 단일, 수상 이력은 다중 선택
// 수상 이력은 고른 항목을 모두 이어서 보여 줌
export const getGisuProjectFilters = (generations: GisuGeneration[]): GisuProjectFilter[] => [
  {
    key: 'generation',
    label: '전체 기수',
    options: generations.map(({ generation }) => ({
      value: String(generation),
      label: `${generation}기`,
    })),
  },
  {
    key: 'award',
    label: '수상 이력',
    multiple: true,
    showAllSelected: true,
    options: (Object.keys(GISU_PROJECT_AWARD_LABEL) as GisuProjectAward[]).map((award) => ({
      value: award,
      label: GISU_PROJECT_AWARD_LABEL[award],
    })),
  },
];
