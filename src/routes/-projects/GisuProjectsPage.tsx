import { PageHeader, Pagination } from '@umc-product/react';
import { useMemo, useState } from 'react';

import { useSessionStore } from '@/entities/session';
import {
  getGisuProjectFilters,
  getGisuProjectPage,
  GISU_PROJECT_GRID_CLASS,
  type GisuProject,
  GisuProjectCard,
  GisuProjectEmpty,
  type GisuProjectFilterKey,
  GisuProjectSkeleton,
  INITIAL_GISU_PROJECT_FILTERS,
  useChapterProjectIds,
  useGisuProjectPageSize,
  useGisuProjects,
} from '@/features/gisu-projects';
import {
  type ProjectActions,
  type ProjectPeriod,
  toProject,
  useProjectWithDetail,
} from '@/features/project-list';
import { getBrandProjectUrl } from '@/shared/config/externalLinks';
import { FilterDropdownGroup } from '@/widgets/filterDropdownGroup';
import { SearchBar } from '@/widgets/searchBar';

import ProjectDetailModal from '../demo-day/team-matching/-projects/ProjectDetailModal';

const BREADCRUMBS = [{ label: '기수별 프로젝트' }];

// 피그마: 기수를 고르기 전에는 지부 필터를 숨기고, 기수를 고르면 나타남
const FILTER_KEYS: GisuProjectFilterKey[] = ['generation', 'award'];
const FILTER_KEYS_WITH_CHAPTER: GisuProjectFilterKey[] = ['generation', 'chapter', 'award'];

// 상세 모달: 매칭이 끝난 프로젝트로 보고 모든 파트의 인원 · TO를 그대로 보여 줌
const FINISHED_PERIOD: ProjectPeriod = { track: 'PE', phase: 'MATCHING', round: 3 };

// 기수별 프로젝트 (사이드바 없는 전체 폭 화면)
// 피그마 반응형: 768 이상 좌우 64 · 767 이하 좌우 20. 검색 · 필터 줄은 1440 이상 1:2, 768~1439 1:1, 767 이하 위아래로 나뉨
// 카드: 수상작은 브랜드 사이트 상세(새 탭), 그 외는 프로젝트 목록과 같은 상세 모달
const GisuProjectsPage = () => {
  const pageSize = useGisuProjectPageSize();
  // 팀원 구성 조회는 로그인이 필요해서 비로그인에게는 팀원 구성 버튼을 숨김
  const isLoggedIn = useSessionStore((state) => state.session.memberId !== null);
  const [keyword, setKeyword] = useState('');
  const [filters, setFilters] = useState(INITIAL_GISU_PROJECT_FILTERS);
  const [page, setPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState<GisuProject | null>(null);

  const gisuProjects = useGisuProjects();
  const generations = useMemo(() => gisuProjects.data?.generations ?? [], [gisuProjects.data]);
  const selectedGisuId =
    generations.find(({ generation }) => String(generation) === filters.generation[0])?.gisuId ??
    null;
  const chapterProjects = useChapterProjectIds(selectedGisuId, filters.chapter);
  const isPending = gisuProjects.isPending || chapterProjects.isPending;
  const isError = gisuProjects.isError || chapterProjects.isError;

  const filterDropdowns = useMemo(
    () => getGisuProjectFilters(generations, filters.generation),
    [generations, filters.generation],
  );
  // 화면 폭이 바뀌어 페이지 수가 줄면 마지막 페이지로 맞춰 보여 줌
  const {
    projects,
    page: currentPage,
    totalPages,
  } = getGisuProjectPage({
    projects: gisuProjects.data?.projects ?? [],
    keyword,
    filters,
    chapterProjectIds: chapterProjects.ids,
    page,
    pageSize,
  });

  const modalProject = useProjectWithDetail(
    useMemo(() => selectedProject && toProject(selectedProject.summary, null), [selectedProject]),
  );
  const modalActions: ProjectActions = { primary: null, showTeamButton: isLoggedIn };

  const handleKeywordChange = (value: string) => {
    setKeyword(value);
    setPage(1);
  };

  const handleFilterChange = (key: GisuProjectFilterKey, value: string[]) => {
    // 기수가 바뀌면 지부 목록도 바뀌므로 고른 지부를 비움
    setFilters((prev) => ({ ...prev, [key]: value, ...(key === 'generation' && { chapter: [] }) }));
    setPage(1);
  };

  return (
    <main className="flex flex-1 flex-col gap-8 bg-teal-grey-50 px-5 pt-12 pb-20 md:px-16">
      <PageHeader
        breadcrumbs={BREADCRUMBS}
        title="기수별 프로젝트"
        description="기수별 데모데이 프로젝트를 확인해요"
      />
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-x-5 wide:grid-cols-3">
          <SearchBar
            value={keyword}
            onValueChange={handleKeywordChange}
            placeholder="프로젝트 명으로 검색하세요"
          />
          {/* 좁은 화면에서 필터가 넘치면 다음 줄로 (가로 스크롤이면 펼친 목록이 잘림) */}
          <FilterDropdownGroup
            filters={filterDropdowns}
            keys={filters.generation.length > 0 ? FILTER_KEYS_WITH_CHAPTER : FILTER_KEYS}
            values={filters}
            onValueChange={handleFilterChange}
            className="flex-wrap md:justify-end wide:col-span-2"
          />
        </div>
        {/* TODO: 불러오기 실패 화면이 피그마에 나오면 교체 */}
        {isError ? (
          <p role="alert" className="text-body-3-medium text-red-500">
            프로젝트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
          </p>
        ) : isPending ? (
          <GisuProjectSkeleton count={pageSize} />
        ) : projects.length === 0 ? (
          <GisuProjectEmpty />
        ) : (
          <div className="flex flex-col gap-8">
            <ul className={GISU_PROJECT_GRID_CLASS}>
              {projects.map((project) => (
                <li key={project.id} className="flex flex-col">
                  <GisuProjectCard
                    project={project}
                    href={
                      project.brandProjectId
                        ? getBrandProjectUrl(project.brandProjectId)
                        : undefined
                    }
                    onClick={() => setSelectedProject(project)}
                  />
                </li>
              ))}
            </ul>
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              className="self-center"
            />
          </div>
        )}
      </div>
      <ProjectDetailModal
        project={modalProject}
        period={FINISHED_PERIOD}
        actions={modalActions}
        onClose={() => setSelectedProject(null)}
      />
    </main>
  );
};

export default GisuProjectsPage;
