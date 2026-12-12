import { ApiError } from '@/shared/api/client';
import { toId } from '@/shared/api/toId';

import { findDraftApplicationId } from '../model/findDraftApplicationId';
import { createApplication } from './createApplication';
import { getMyApplications } from './getMyApplications';

type PrepareDraftParams = {
  gisuId: number | null;
  projectId: number;
  matchingRoundId: number;
};

// 이 프로젝트 · 차수에 쓸 임시저장 지원서 ID를 돌려줌
// - 이 프로젝트의 초안이 있으면 그걸 쓰고, 없으면 새로 만듦
export const prepareDraft = async ({ gisuId, projectId, matchingRoundId }: PrepareDraftParams) => {
  const drafts = gisuId === null ? [] : await getMyApplications({ gisuId, status: 'DRAFT' });
  const draftId = findDraftApplicationId(drafts, projectId, matchingRoundId);
  if (draftId !== null) return draftId;

  const created = await createApplication({ projectId, matchingRoundId });
  const applicationId = toId(created.applicationId);
  if (applicationId === null) {
    throw new ApiError(0, 'APPLICATION_NOT_CREATED', '지원서를 만들지 못했어요.');
  }
  return applicationId;
};
