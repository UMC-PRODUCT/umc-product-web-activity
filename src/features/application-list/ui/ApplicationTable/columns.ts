import type { RecruitPart } from '../../model/types';

// 헤더와 행이 같은 열 너비를 쓰도록 모아둠 (피그마 고정 폭)
export const COLUMN_CLASS = {
  project: 'w-[220px] shrink-0',
  part: 'w-[97px] shrink-0',
  challenger: 'w-[180px] shrink-0',
  status: 'w-[130px] shrink-0',
} as const;

// 모집 파트 열 묶음 (열 사이 10px)
export const RECRUIT_GROUP_CLASS = 'flex shrink-0 items-center gap-2.5';

export const RECRUIT_COLUMNS: { part: RecruitPart; label: string; width: string }[] = [
  { part: 'DESIGN', label: 'Design 지원', width: 'w-[104px] shrink-0' },
  { part: 'WEB_PE', label: 'Web PE 지원', width: 'w-[105px] shrink-0' },
  { part: 'MOBILE_PE', label: 'Mobile PE 지원', width: 'w-[107px] shrink-0' },
];

// 이보다 좁으면 표 전체를 가로로 스크롤 (지원자 줄의 최소 폭 기준)
export const TABLE_MIN_WIDTH_CLASS = 'min-w-[1040px]';
