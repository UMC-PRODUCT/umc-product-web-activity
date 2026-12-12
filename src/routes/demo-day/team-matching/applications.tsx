import { createFileRoute } from '@tanstack/react-router';

import { useApplicationsView } from '@/entities/session';
import FixedWidthPage from '@/shared/ui/FixedWidthPage';

import AdminApplications from './-applications/AdminApplications';
import ChallengerApplications from './-applications/ChallengerApplications';
import PmApplications from './-applications/PmApplications';

type ApplicationsSearch = { chapterId?: number; projectId?: number; applicantId?: string };

const toOptionalNumber = (value: unknown) =>
  typeof value === 'number'
    ? value
    : typeof value === 'string'
      ? Number(value) || undefined
      : undefined;

// 지원 현황: 주소는 하나, 권한(뷰)에 따라 화면만 다르게
const ApplicationsPage = () => {
  const view = useApplicationsView();
  const { chapterId, projectId, applicantId } = Route.useSearch();
  const initialOpenedApplicant =
    projectId !== undefined && applicantId !== undefined ? { projectId, applicantId } : null;
  return (
    <FixedWidthPage>
      {view === 'ADMIN' && (
        <AdminApplications
          initialChapterId={chapterId}
          initialOpenedApplicant={initialOpenedApplicant}
        />
      )}
      {view === 'PM_CHALLENGER' && <PmApplications initialApplicantId={applicantId} />}
      {view === 'CHALLENGER' && <ChallengerApplications />}
    </FixedWidthPage>
  );
};

export const Route = createFileRoute('/demo-day/team-matching/applications')({
  validateSearch: (search): ApplicationsSearch => ({
    chapterId: toOptionalNumber(search.chapterId),
    projectId: toOptionalNumber(search.projectId),
    applicantId:
      typeof search.applicantId === 'string' || typeof search.applicantId === 'number'
        ? String(search.applicantId)
        : undefined,
  }),
  component: ApplicationsPage,
});
