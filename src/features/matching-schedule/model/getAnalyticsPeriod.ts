import type { AnalyticsPhase, AnalyticsRound } from '@/shared/lib/analytics';
import type { components } from '@/types/api';

type MatchingRound = components['schemas']['ProjectMatchingRoundResponse'];
type ServerTrack = NonNullable<MatchingRound['type']>;

export type AnalyticsPeriod = { round: AnalyticsRound; phase: AnalyticsPhase };

const REGULAR_PHASES = ['FIRST', 'SECOND', 'THIRD'] as const;

const toTime = (value: string | undefined) => (value ? new Date(value).getTime() : null);

const getTrackPeriod = (rounds: MatchingRound[], now: number): AnalyticsPeriod => {
  const regular = REGULAR_PHASES.flatMap((phase) => rounds.filter((r) => r.phase === phase));
  const random = rounds.find((r) => r.phase === 'RANDOM_MATCHING');
  const firstStart = toTime(regular[0]?.startsAt);
  if (firstStart === null || now < firstStart) return { round: 1, phase: 'register' };

  for (let index = 0; index < regular.length; index++) {
    const round = regular[index];
    const roundNumber = (index + 1) as AnalyticsRound;
    const start = toTime(round.startsAt);
    const end = toTime(round.endsAt);
    const nextStart = toTime((regular[index + 1] ?? random)?.startsAt);
    if (start === null || end === null) continue;
    if (now >= start && now <= end) return { round: roundNumber, phase: 'apply' };
    if (now > end && (nextStart === null || now < nextStart)) {
      const publishAt = toTime(round.resultPublishAt);
      return {
        round: roundNumber,
        phase: publishAt !== null && now >= publishAt ? 'announced' : 'matching',
      };
    }
  }

  const randomEnd = toTime(random?.endsAt);
  if (random && (randomEnd === null || now <= randomEnd)) {
    return { round: 4, phase: 'admin_assign' };
  }
  return {
    round: random ? 4 : (Math.max(regular.length, 1) as AnalyticsRound),
    phase: 'announced',
  };
};

// 챌린저는 본인 트랙, 그 외에는 지원 기간인 트랙 → 진행 중인 트랙 → Plan-Design 순으로 따름
export const getAnalyticsPeriod = (
  rounds: MatchingRound[],
  now: Date,
  challengerTrack: ServerTrack | null,
): AnalyticsPeriod => {
  const time = now.getTime();
  const periodOf = (track: ServerTrack) =>
    getTrackPeriod(
      rounds.filter(({ type }) => type === track),
      time,
    );
  if (challengerTrack) return periodOf(challengerTrack);

  const developer = periodOf('PLAN_DEVELOPER');
  const design = periodOf('PLAN_DESIGN');
  if (developer.phase === 'apply') return developer;
  if (design.phase === 'apply') return design;
  const isOngoing = ({ phase, round }: AnalyticsPeriod) =>
    phase !== 'register' && !(phase === 'announced' && round === 4);
  return isOngoing(developer) ? developer : design;
};
