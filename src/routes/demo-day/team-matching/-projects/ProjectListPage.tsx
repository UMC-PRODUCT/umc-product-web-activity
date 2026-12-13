import { Outlet, useMatchRoute } from '@tanstack/react-router';
import { PageHeader, Pagination } from '@umc-product/react';
import { useEffect, useState } from 'react';

import { useChapters } from '@/entities/chapter';
import { type Role, useApplicationsView, useSessionStore } from '@/entities/session';
import { useDesignMatchingEndedChapterIds } from '@/features/matching-schedule';
import {
  getProjectActions,
  INITIAL_PROJECT_FILTERS,
  PROJECT_LIST_GRID_CLASS,
  type ProjectFilterKey,
  ProjectListCard,
  ProjectListEmpty,
  ProjectListSkeleton,
  PROJECTS_PER_PAGE,
  useProjectFilters,
  useProjectGisuId,
  useProjects,
  useProjectViewer,
  useProjectWithDetail,
} from '@/features/project-list';
import { trackEvent } from '@/shared/lib/analytics';
import { formatSchoolName } from '@/shared/lib/formatSchoolName';
import { FilterDropdownGroup } from '@/widgets/filterDropdownGroup';
import { SearchBar } from '@/widgets/searchBar';

import { getBreadcrumbs } from '../-shared/constants';
import { getApplyBlockReason } from './getApplyBlockReason';
import ProjectDetailModal from './ProjectDetailModal';
import { useProjectPeriod } from './useProjectPeriod';

// 검색어를 입력하는 동안은 조회하지 않고, 멈추면 조회
const KEYWORD_DEBOUNCE_MS = 300;

// 지부 필터 없이 전체 목록으로 시작하는 권한 (중앙운영 · 지부장은 소속 지부로 고정해서 시작)
const ALL_CHAPTER_ROLES: Role[] = ['SUPER_ADMIN', 'HQ_LEAD'];

// 프로젝트 목록: 주소는 하나, 권한(뷰)과 지원 · 매칭 기간에 따라 상세 모달 버튼만 달라짐
// 프로젝트 조회는 어드민 · 챌린저 상관없이 전 지부를 볼 수 있음
const ProjectListPage = () => {
  const session = useSessionStore((state) => state.session);
  const view = useApplicationsView();
  const viewer = useProjectViewer(session, view);
  const gisuId = useProjectGisuId(session);
  const { data: chapters = [] } = useChapters(gisuId);
  const [keyword, setKeyword] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  // 처음에는 사용자 소속 지부(매칭 지부 이동 반영)로 거른 목록
  // 최고 관리자 · 총괄단과 소속이 없는 사용자(비로그인)는 전체
  const [filters, setFilters] = useState(() =>
    session.serverChapterId === null || ALL_CHAPTER_ROLES.includes(session.role)
      ? INITIAL_PROJECT_FILTERS
      : { ...INITIAL_PROJECT_FILTERS, chapter: [String(session.serverChapterId)] },
  );
  const [page, setPage] = useState(1);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchKeyword(keyword);
      setPage(1);
    }, KEYWORD_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [keyword]);

  const { data, isPending } = useProjects({
    gisuId,
    keyword: searchKeyword,
    filters,
    page,
  });
  const projects = data?.projects ?? [];
  const totalPages = data?.totalPages ?? 1;

  const selectedProject = useProjectWithDetail(
    projects.find(({ projectId }) => projectId === selectedProjectId) ?? null,
  );
  // 프로젝트 지부는 응답에 없어서 PM의 학교로 찾음. 운영진은 다른 지부 프로젝트도 보므로 그 지부 일정으로 기간을 판단
  const findChapterId = (schoolName: string) =>
    chapters.find(({ schools }) =>
      schools.some(({ name }) => formatSchoolName(name) === schoolName),
    )?.id;
  const projectChapterId =
    view === 'ADMIN' && selectedProject ? findChapterId(selectedProject.schoolName) : undefined;
  const period = useProjectPeriod(session, view, viewer, projectChapterId);
  const designEndedChapterIds = useDesignMatchingEndedChapterIds(
    view === 'ADMIN'
      ? projects.flatMap(({ schoolName }) => {
          const chapterId = findChapterId(schoolName);
          return chapterId === undefined ? [] : [chapterId];
        })
      : [],
  );
  const getCardPeriod = (schoolName: string) => {
    if (view !== 'ADMIN') return period;
    const chapterId = findChapterId(schoolName);
    return {
      ...period,
      isDesignMatchingEnded: chapterId !== undefined && designEndedChapterIds.has(chapterId),
    };
  };
  const filterDropdowns = useProjectFilters(gisuId);
  // 지원서 시트가 떠 있는 동안 상세 카드는 숨김 (선택은 유지해서 시트를 닫으면 다시 보임)
  const matchRoute = useMatchRoute();
  const isApplying = !!matchRoute({ to: '/demo-day/team-matching/projects/$projectId/apply' });

  const selectedActions =
    selectedProject &&
    getProjectActions({
      role: session.role,
      // 프로젝트 지부는 서버 지부 ID(문자열)라 사용자 소속도 서버 지부로 비교
      chapterId: session.serverChapterId === null ? null : String(session.serverChapterId),
      view,
      project: selectedProject,
      period,
      viewer,
    });

  const handleFilterChange = (key: ProjectFilterKey, value: string[]) => {
    if (value.length > 0) trackEvent('list_filter_use', { filter_type: key });
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    // 반응형은 기수별 프로젝트와 같음: 검색 · 필터 줄은 1440 이상 1:2, 768~1439 1:1, 767 이하 위아래로 나뉨
    // 좌우 여백은 사이드바 옆 32px(피그마), 767 이하 20px
    <main className="flex flex-col gap-8 px-5 pt-12 pb-20 md:px-8">
      <PageHeader
        breadcrumbs={getBreadcrumbs('프로젝트 목록')}
        title="프로젝트 목록"
        description="등록된 11기의 프로젝트를 확인해요."
      />
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-x-5 wide:grid-cols-3">
          <SearchBar
            value={keyword}
            onValueChange={setKeyword}
            placeholder="프로젝트 명으로 검색하세요"
          />
          {/* 좁은 화면에서 필터가 넘치면 다음 줄로 (가로 스크롤이면 펼친 목록이 잘림) */}
          <FilterDropdownGroup
            filters={filterDropdowns}
            values={filters}
            onValueChange={handleFilterChange}
            className="flex-wrap md:justify-end wide:col-span-2"
          />
        </div>
        {isPending ? (
          <ProjectListSkeleton count={PROJECTS_PER_PAGE} />
        ) : projects.length === 0 ? (
          <ProjectListEmpty />
        ) : (
          <div className="flex flex-col gap-8">
            <div className={PROJECT_LIST_GRID_CLASS}>
              {projects.map((project) => (
                <ProjectListCard
                  period={getCardPeriod(project.schoolName)}
                  key={project.projectId}
                  project={project}
                  onClick={() => setSelectedProjectId(project.projectId)}
                />
              ))}
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              className="self-center"
            />
          </div>
        )}
      </div>
      <ProjectDetailModal
        project={isApplying ? null : selectedProject}
        period={period}
        actions={selectedActions}
        blockReason={selectedActions ? getApplyBlockReason(selectedActions, viewer) : undefined}
        onClose={() => setSelectedProjectId(null)}
      />
      {/* 지원하기 라우트(projects/$projectId/apply)의 지원서 시트가 목록 위에 뜸 */}
      <Outlet />
    </main>
  );
};

export default ProjectListPage;
