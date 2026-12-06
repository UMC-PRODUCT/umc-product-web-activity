import type { GisuProjectSummary } from '../api/getGisuProjects';

export type GisuProjectAward = 'GRAND' | 'EXCELLENCE' | 'MERIT';

export type GisuChapter = { id: string; name: string };

// 프로젝트가 있는 기수와 그 기수의 지부 목록 (기수 · 지부 필터에 씀)
export type GisuGeneration = { gisuId: string; generation: number; chapters: GisuChapter[] };

export type GisuProject = {
  id: string; // 서버 프로젝트 ID
  name: string;
  description: string;
  parts: string[]; // 표시용 파트 이름 (Plan · Design · Web · SpringBoot)
  generation: number; // 기수 (10 → 10기)
  award: GisuProjectAward | null; // 수상하지 않은 프로젝트는 null
  brandProjectId: string | null; // 브랜드 사이트 상세 주소(/projects/:id). 수상작만 있음
  thumbnailUrl: string | null;
  summary: GisuProjectSummary; // 상세 모달에 넘길 서버 원본
};

export type GisuProjectFilterKey = 'generation' | 'chapter' | 'award';

// 필터 값은 단일 선택이어도 배열 (빈 배열이면 전체). 기수는 기수 번호, 지부는 지부 ID
export type GisuProjectFilterValues = Record<GisuProjectFilterKey, string[]>;
