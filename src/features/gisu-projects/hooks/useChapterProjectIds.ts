import { useQueries } from '@tanstack/react-query';

import { toId } from '@/shared/api/toId';

import { getAllGisuProjects } from '../api/getGisuProjects';
import { GISU_PROJECTS_STALE_TIME_MS } from './useGisuProjects';

// 고른 지부들의 프로젝트 ID. 프로젝트 응답에 지부가 없어서 지부별로 다시 조회해 거름
// 지부를 고르지 않았으면 부르지 않고 ids는 null
export const useChapterProjectIds = (gisuId: string | null, chapterIds: string[]) => {
  const results = useQueries({
    queries: chapterIds.map((chapterId) => ({
      queryKey: ['gisu-projects', 'chapter', gisuId, chapterId],
      queryFn: () => getAllGisuProjects(gisuId as string, chapterId),
      enabled: gisuId !== null,
      staleTime: GISU_PROJECTS_STALE_TIME_MS,
      select: (projects: Awaited<ReturnType<typeof getAllGisuProjects>>) =>
        projects.flatMap(({ id }) => {
          const projectId = toId(id);
          return projectId === null ? [] : [String(projectId)];
        }),
    })),
  });

  if (chapterIds.length === 0) return { ids: null, isPending: false, isError: false };
  return {
    ids: new Set(results.flatMap(({ data }) => data ?? [])),
    isPending: results.some(({ isPending }) => isPending),
    isError: results.some(({ isError }) => isError),
  };
};
