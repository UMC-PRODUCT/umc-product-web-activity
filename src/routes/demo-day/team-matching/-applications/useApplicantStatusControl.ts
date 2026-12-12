import { useState } from 'react';

import {
  type Applicant,
  type ApplicantStatus,
  useDecisionPermissions,
  useUpdateApplicantStatus,
} from '@/features/application-list';
import { getDecisionOpenRoundIds, useMatchingRounds } from '@/features/matching-schedule';
import { ApiError } from '@/shared/api/client';
import { toId } from '@/shared/api/toId';
import { trackEvent } from '@/shared/lib/analytics';

import { useOneLineToast } from '../-shared/useOneLineToast';

// 지원 현황(어드민 · PM)의 배정 상태 변경
// 바꿀 수 있는 조건 (서버 규칙과 같게): 프로젝트 권한(canDecide) + 지원자 차수가 결정 기간(지원 마감 ~ 결정 마감)
export const useApplicantStatusControl = (chapterId: number | null, projectIds: number[]) => {
  const [now] = useState(() => new Date());
  const toast = useOneLineToast();
  const { data: permissions } = useDecisionPermissions(projectIds);
  const { data: rounds } = useMatchingRounds(chapterId ?? undefined);
  const openRoundIds = getDecisionOpenRoundIds(rounds ?? [], now);
  const closedRoundIds = new Set(
    (rounds ?? []).flatMap(({ id, decisionDeadline }) => {
      const roundId = toId(id);
      return roundId !== null && decisionDeadline && new Date(decisionDeadline) < now
        ? [roundId]
        : [];
    }),
  );
  const updateStatus = useUpdateApplicantStatus();

  const canChangeStatus = (projectId: number) => (applicant: Applicant) =>
    permissions?.get(projectId) === true &&
    applicant.matchingRoundId !== null &&
    openRoundIds.has(applicant.matchingRoundId);

  const isDecisionClosed = (projectId: number) => (applicant: Applicant) =>
    permissions?.get(projectId) === true &&
    applicant.matchingRoundId !== null &&
    closedRoundIds.has(applicant.matchingRoundId);

  const showDecisionClosedToast = () => {
    trackEvent('judge_blocked', { reason: 'not_matching_period' });
    toast.show('매칭 기간이 종료되어 결과를 변경할 수 없어요', { color: 'error' });
  };

  const changeStatus =
    (projectId: number) =>
    ({ applicationId, status: previous }: Applicant, status: ApplicantStatus) => {
      if (status === previous) return;
      updateStatus.mutate(
        { projectId, applicationId, status },
        // 서버가 거절하면(결정 기간이 지났거나 같은 차수에 다른 활성 지원서 등) 사유를 보여 줌
        {
          onError: (error) => {
            const isQuota =
              (error instanceof ApiError && error.code.includes('QUOTA')) ||
              error.message.includes('TO');
            trackEvent('judge_blocked', { reason: isQuota ? 'quota_exceeded' : 'other' });
            toast.show(error.message, { color: 'error' });
          },
        },
      );
    };

  return {
    canChangeStatus,
    isDecisionClosed,
    showDecisionClosedToast,
    changeStatus,
    isUpdating: updateStatus.isPending,
  };
};
