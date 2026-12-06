import type { SelectOption } from '@umc-product/react';

import type {
  GisuGeneration,
  GisuProjectAward,
  GisuProjectFilterKey,
  GisuProjectFilterValues,
} from './types';

export const INITIAL_GISU_PROJECT_FILTERS: GisuProjectFilterValues = {
  generation: [],
  chapter: [],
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

// 피그마 "기수별 프로젝트 목록_ 메뉴 드롭다운 케이스 정리": 기수는 단일, 지부 · 수상 이력은 다중 선택
// 수상 이력은 고른 항목을 모두 이어서 보여 줌 (지부는 "첫 항목 외 N")
// 지부 목록은 고른 기수의 지부만 (지부 값은 지부 ID)
export const getGisuProjectFilters = (
  generations: GisuGeneration[],
  selectedGenerations: string[],
): GisuProjectFilter[] => {
  const chapters = generations
    .filter(({ generation }) => selectedGenerations.includes(String(generation)))
    .flatMap(({ chapters }) => chapters)
    .sort((a, b) => a.name.localeCompare(b.name, 'ko'));

  return [
    {
      key: 'generation',
      label: '전체 기수',
      options: generations.map(({ generation }) => ({
        value: String(generation),
        label: `${generation}기`,
      })),
    },
    {
      key: 'chapter',
      label: '지부',
      multiple: true,
      options: chapters.map(({ id, name }) => ({ value: id, label: name })),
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
};
