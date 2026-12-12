import { describe, expect, it } from 'vitest';

import { getAnalyticsPeriod } from './getAnalyticsPeriod';

const round = (
  phase: 'FIRST' | 'SECOND' | 'THIRD' | 'RANDOM_MATCHING',
  startsAt: string,
  endsAt: string,
  resultPublishAt?: string,
  type: 'PLAN_DESIGN' | 'PLAN_DEVELOPER' = 'PLAN_DESIGN',
) => ({ phase, type, startsAt, endsAt, resultPublishAt });

const rounds = [
  round('FIRST', '2026-12-01T10:00:00', '2026-12-01T23:59:00', '2026-12-02T20:00:00'),
  round('SECOND', '2026-12-03T10:00:00', '2026-12-03T23:59:00', '2026-12-04T20:00:00'),
  round('THIRD', '2026-12-05T10:00:00', '2026-12-05T23:59:00', '2026-12-06T20:00:00'),
  round('RANDOM_MATCHING', '2026-12-07T10:00:00', '2026-12-07T20:00:00'),
];

const at = (value: string) => getAnalyticsPeriod(rounds, new Date(value), 'PLAN_DESIGN');

describe('getAnalyticsPeriod', () => {
  it('1차 시작 전은 등록 기간', () => {
    expect(at('2026-11-30T12:00:00')).toEqual({ round: 1, phase: 'register' });
  });

  it('차수 지원 기간', () => {
    expect(at('2026-12-03T12:00:00')).toEqual({ round: 2, phase: 'apply' });
  });

  it('지원 마감 뒤 발표 전은 매칭 기간, 발표 뒤는 발표 후', () => {
    expect(at('2026-12-02T12:00:00')).toEqual({ round: 1, phase: 'matching' });
    expect(at('2026-12-02T21:00:00')).toEqual({ round: 1, phase: 'announced' });
  });

  it('랜덤 매칭 기간은 4차 어드민 배정 기간, 끝나면 4차 발표 후', () => {
    expect(at('2026-12-07T12:00:00')).toEqual({ round: 4, phase: 'admin_assign' });
    expect(at('2026-12-08T12:00:00')).toEqual({ round: 4, phase: 'announced' });
  });

  it('일정이 없으면 등록 기간', () => {
    expect(getAnalyticsPeriod([], new Date(), null)).toEqual({ round: 1, phase: 'register' });
  });

  it('트랙을 모르면 지원 기간인 트랙을 따름', () => {
    const developer = rounds.map((r) => ({
      ...r,
      type: 'PLAN_DEVELOPER' as const,
      startsAt: r.startsAt.replace('12-0', '12-1'),
      endsAt: r.endsAt.replace('12-0', '12-1'),
    }));
    const period = getAnalyticsPeriod(
      [...rounds, ...developer],
      new Date('2026-12-11T12:00:00'),
      null,
    );
    expect(period).toEqual({ round: 1, phase: 'apply' });
  });
});
