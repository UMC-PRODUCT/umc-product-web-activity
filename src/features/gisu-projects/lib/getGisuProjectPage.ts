import type { GisuProject, GisuProjectAward, GisuProjectFilterValues } from '../model/types';

// 피그마 정렬: 대상 → 최우수상 → 우수상 → 일반, 같은 등급 안에서는 최근 기수부터
const AWARD_RANK: Record<GisuProjectAward, number> = { GRAND: 0, EXCELLENCE: 1, MERIT: 2 };
const NO_AWARD_RANK = 3;

const toAwardRank = (award: GisuProject['award']) =>
  award === null ? NO_AWARD_RANK : AWARD_RANK[award];

export const sortGisuProjects = (projects: GisuProject[]) =>
  [...projects].sort(
    (a, b) => toAwardRank(a.award) - toAwardRank(b.award) || b.generation - a.generation,
  );

// 지부를 골랐으면 chapterProjectIds(고른 지부들로 조회한 프로젝트 ID)에 있는 프로젝트만 남김
// 프로젝트 응답에 지부가 없어서 지부별 조회 결과로 거름
export const filterGisuProjects = (
  projects: GisuProject[],
  keyword: string,
  { generation, chapter, award }: GisuProjectFilterValues,
  chapterProjectIds: ReadonlySet<string> | null,
) => {
  const search = keyword.trim().toLowerCase();
  return projects.filter(
    (project) =>
      (!search || project.name.toLowerCase().includes(search)) &&
      (generation.length === 0 || generation.includes(String(project.generation))) &&
      (chapter.length === 0 || (chapterProjectIds?.has(project.id) ?? false)) &&
      (award.length === 0 || (project.award !== null && award.includes(project.award))),
  );
};

type GetGisuProjectPageParams = {
  projects: GisuProject[];
  keyword: string;
  filters: GisuProjectFilterValues;
  chapterProjectIds: ReadonlySet<string> | null;
  page: number; // 1부터
  pageSize: number;
};

// 검색 · 필터 · 정렬한 뒤 한 페이지만 자름. 페이지가 범위를 넘으면 마지막 페이지로 맞춤
export const getGisuProjectPage = ({
  projects,
  keyword,
  filters,
  chapterProjectIds,
  page,
  pageSize,
}: GetGisuProjectPageParams) => {
  const filtered = sortGisuProjects(
    filterGisuProjects(projects, keyword, filters, chapterProjectIds),
  );
  const totalPages = Math.max(Math.ceil(filtered.length / pageSize), 1);
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * pageSize;
  return {
    projects: filtered.slice(start, start + pageSize),
    page: currentPage,
    totalPages,
  };
};
