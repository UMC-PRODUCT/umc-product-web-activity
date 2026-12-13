import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';

import { getMatchingRounds } from '../api/getMatchingRounds';
import { getMatchingStepFromRounds } from '../model/getMatchingStepFromRounds';

export const useDesignMatchingEndedChapterIds = (chapterIds: number[]) => {
  const [now] = useState(() => new Date());
  const uniqueIds = [...new Set(chapterIds)];
  return useQueries({
    queries: uniqueIds.map((chapterId) => ({
      queryKey: ['matching-rounds', chapterId],
      queryFn: () => getMatchingRounds({ chapterId }),
    })),
    combine: (results) =>
      new Set(
        uniqueIds.filter((_, index) => {
          const rounds = results[index]?.data;
          if (!rounds) return false;
          const step = getMatchingStepFromRounds(
            rounds.filter(({ type }) => type === 'PLAN_DESIGN'),
            now,
          );
          return step?.status === 'ENDED';
        }),
      ),
  });
};
