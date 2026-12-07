import { useState } from 'react';

import type { Applicant } from '@/features/application-list';
import { useMatchingRounds } from '@/features/matching-schedule';
import { toId } from '@/shared/api/toId';

export const useMatchingPeriodAccess = (chapterId: number | null) => {
  const [now] = useState(() => new Date());
  const { data: rounds = [] } = useMatchingRounds(chapterId ?? undefined);

  const publishedRoundIds = new Set(
    rounds.flatMap(({ id, resultPublishAt }) => {
      const roundId = toId(id);
      return roundId !== null && resultPublishAt && new Date(resultPublishAt) <= now
        ? [roundId]
        : [];
    }),
  );

  const applyClosedRoundIds = new Set(
    rounds.flatMap(({ id, phase, endsAt }) => {
      const roundId = toId(id);
      return roundId !== null && phase !== 'RANDOM_MATCHING' && endsAt && new Date(endsAt) <= now
        ? [roundId]
        : [];
    }),
  );

  return {
    isModalLocked: applyClosedRoundIds.size === 0,
    canOpenApplicant: ({ matchingRoundId }: Applicant) =>
      matchingRoundId !== null && applyClosedRoundIds.has(matchingRoundId),
    isResultPublished: ({ matchingRoundId }: Applicant) =>
      matchingRoundId !== null && publishedRoundIds.has(matchingRoundId),
  };
};
