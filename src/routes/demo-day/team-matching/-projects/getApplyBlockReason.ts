import {
  NOTICE_ALREADY_APPLIED,
  NOTICE_NOT_APPLY_PERIOD,
  NOTICE_PART_MISMATCH,
  NOTICE_RECRUIT_CLOSED,
  type ProjectActions,
  type ProjectViewer,
} from '@/features/project-list';
import type { ApplyBlockReason } from '@/shared/lib/analytics';

const NOTICE_REASON: Record<string, ApplyBlockReason> = {
  [NOTICE_NOT_APPLY_PERIOD]: 'not_apply_period',
  [NOTICE_RECRUIT_CLOSED]: 'recruit_closed',
  [NOTICE_PART_MISMATCH]: 'part_mismatch',
  [NOTICE_ALREADY_APPLIED]: 'already_applied',
};

export const getApplyBlockReason = (
  { primary }: ProjectActions,
  viewer: ProjectViewer,
): ApplyBlockReason | undefined => {
  if (primary?.kind === 'APPLY' && !primary.disabled) return undefined;
  if (primary?.kind === 'MY_APPLICATION') return 'already_applied';
  if (primary === null && viewer.isMatched) return 'already_matched';
  return primary?.notice ? NOTICE_REASON[primary.notice] : undefined;
};
