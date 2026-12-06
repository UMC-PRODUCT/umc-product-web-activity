import { api } from '@/shared/api/client';
import type { components, operations } from '@/types/api';

type ProjectsOperation = operations['PROJECT-001'];
type ProjectsResponse = NonNullable<ProjectsOperation['responses'][200]['content']['*/*']>;

export type GisuProjectSummary = NonNullable<ProjectsResponse['content']>[number];
export type GisuListResponse = components['schemas']['GisuPageResponse'];
export type GisuOrganizationResponse = components['schemas']['GisuOrganizationV2Response'];

// 한 번에 받을 개수. 한 기수 프로젝트가 수십 개라 보통 한 페이지로 끝남
const PAGE_SIZE = 200;

/** 전체 기수 목록 (최신 기수부터). 비회원도 조회 가능 */
// 문서에는 query가 pageable 객체로 묶여 있지만 실제로는 평평한 query (?page=0&size=100)
export const getGisuList = () => api.get<GisuListResponse>('/api/v1/gisu', { page: 0, size: 100 });

/** 여러 기수의 지부 목록 */
export const getGisuChapters = (gisuIds: string[]) =>
  api.get<GisuOrganizationResponse>('/api/v2/gisu', { id: gisuIds, includeChapter: true });

/** 기수(와 지부)의 공개 프로젝트 전부. 비회원은 공개 상태(IN_PROGRESS · COMPLETED)만 내려옴 */
export const getAllGisuProjects = async (gisuId: string, chapterId?: string) => {
  const projects: GisuProjectSummary[] = [];
  for (let page = 0; ; page += 1) {
    const result = await api.get<ProjectsResponse>('/api/v1/projects', {
      gisuId,
      chapterId,
      page,
      size: PAGE_SIZE,
    });
    projects.push(...(result.content ?? []));
    if (!result.hasNext) return projects;
  }
};
