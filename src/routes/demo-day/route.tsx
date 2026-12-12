import { createFileRoute, Outlet, useMatchRoute } from '@tanstack/react-router';

import { ApplicationFeedbackModal } from '@/features/user-feedback';
import { ViewSwitchBannerGate } from '@/features/view-switch-banner';
import { Sidebar } from '@/widgets/sidebar';

import AnalyticsPeriodSync from './-analytics/AnalyticsPeriodSync';
import MatchingFeedbackGate from './-feedback/MatchingFeedbackGate';

const DemoDayLayout = () => {
  const matchRoute = useMatchRoute();
  const isMatchingStatusPage = !!matchRoute({ to: '/demo-day/team-matching/status' });

  return (
    // 피그마 .docs/Footer: 푸터가 보이기까지 콘텐츠 최소 높이 800. 화면이 더 크면 남는 높이를 채움
    <div className="flex min-h-[800px] flex-1">
      {/* DS SideNavigation은 width 100%라서 폭(피그마 Web/Side Navigation 216px)을 정해주는 래퍼가 필요 */}
      <div className="w-sidebar shrink-0">
        <Sidebar />
      </div>
      <div className="min-w-0 flex-1 bg-teal-grey-50">
        <Outlet />
      </div>
      <ApplicationFeedbackModal />
      {isMatchingStatusPage && <MatchingFeedbackGate />}
      <ViewSwitchBannerGate />
      <AnalyticsPeriodSync />
    </div>
  );
};

export const Route = createFileRoute('/demo-day')({
  component: DemoDayLayout,
});
