import type { AnalyticsUser } from '@/shared/lib/analytics';

import type { MyInfoResponse } from '../api/getMyInfo';
import type { Role } from '../model/types';

type ServerPart = NonNullable<
  NonNullable<NonNullable<MyInfoResponse['currentGisuMemberInfo']>['challenger']>['part']
>;

const PART: Record<ServerPart, string> = {
  PLAN: 'pm',
  DESIGN: 'designer',
  WEB: 'web',
  NODEJS: 'web',
  SPRINGBOOT: 'web',
  WEB_PRODUCT_ENGINEER: 'web',
  ANDROID: 'app',
  IOS: 'app',
  MOBILE_PRODUCT_ENGINEER: 'app',
  ADMIN: 'none',
};

export const toAnalyticsUser = (
  myInfo: MyInfoResponse,
  { role, memberId, chapterName }: { role: Role; memberId: number; chapterName: string | null },
): AnalyticsUser => {
  const part = myInfo.currentGisuMemberInfo?.challenger?.part;
  return {
    memberId,
    role: role.toLowerCase(),
    part: part ? PART[part] : 'none',
    chapter: chapterName ?? 'none',
  };
};
