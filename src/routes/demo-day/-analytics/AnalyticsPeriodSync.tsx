import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { myInfoQueryOptions, useApplicationsView, useSessionStore } from '@/entities/session';
import { getAnalyticsPeriod, useMatchingRounds } from '@/features/matching-schedule';
import { setAnalyticsPeriod } from '@/shared/lib/analytics';

const CHALLENGER_TRACK: Record<string, 'PLAN_DESIGN' | 'PLAN_DEVELOPER'> = {
  DESIGN: 'PLAN_DESIGN',
  WEB_PRODUCT_ENGINEER: 'PLAN_DEVELOPER',
  MOBILE_PRODUCT_ENGINEER: 'PLAN_DEVELOPER',
};

const AnalyticsPeriodSync = () => {
  const { memberId, serverChapterId } = useSessionStore((state) => state.session);
  const view = useApplicationsView();
  const [now] = useState(() => new Date());
  const { data: myInfo } = useQuery({ ...myInfoQueryOptions, enabled: memberId !== null });
  const { data: rounds } = useMatchingRounds(serverChapterId ?? undefined);

  const part = myInfo?.currentGisuMemberInfo?.challenger?.part;
  const challengerTrack = view === 'CHALLENGER' && part ? (CHALLENGER_TRACK[part] ?? null) : null;
  const period = rounds ? getAnalyticsPeriod(rounds, now, challengerTrack) : null;
  const round = period?.round;
  const phase = period?.phase;

  useEffect(() => {
    setAnalyticsPeriod(round && phase ? { round, phase } : null);
  }, [round, phase]);

  return null;
};

export default AnalyticsPeriodSync;
