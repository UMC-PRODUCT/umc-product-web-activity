import { createFileRoute, notFound } from '@tanstack/react-router';

import { findGisuProjectAward } from '@/features/gisu-projects';

import GisuProjectDetailPage, {
  type GisuProjectDetailTab,
} from '../-projects/GisuProjectDetailPage';

const GisuProjectDetailRoute = () => {
  const project = Route.useLoaderData();
  const { tab = 'intro' } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <GisuProjectDetailPage
      project={project}
      tab={tab}
      // 탭은 주소에 남기되 뒤로 가기 기록은 쌓지 않고, 보던 위치도 유지
      onTabChange={(next) =>
        navigate({
          search: next === 'detail' ? { tab: next } : {},
          replace: true,
          resetScroll: false,
        })
      }
    />
  );
};

// 기수별 프로젝트 상세. projectId는 수상작 표의 brandProjectId (예: pop-it)
export const Route = createFileRoute('/projects/$projectId')({
  validateSearch: (search: Record<string, unknown>): { tab?: GisuProjectDetailTab } => ({
    tab: search.tab === 'detail' ? 'detail' : undefined,
  }),
  loader: ({ params }) => {
    const project = findGisuProjectAward(params.projectId);
    if (!project) throw notFound();
    return project;
  },
  component: GisuProjectDetailRoute,
});
