const SERVICE_NAME = 'UPMS';

const PAGE_TITLES: Record<string, string> = {
  '/login': '로그인',
  '/auth/callback': '로그인 중',
  '/guide': '이용 가이드',
  '/projects': '기수별 프로젝트',
  '/projects/$projectId': '프로젝트 상세',
  '/demo-day/team-matching/notice': '팀 매칭 공지',
  '/demo-day/team-matching/notice/new': '팀 매칭 공지 작성',
  '/demo-day/team-matching/projects': '프로젝트 목록',
  '/demo-day/team-matching/projects/$projectId/apply': '지원서 작성',
  '/demo-day/team-matching/applications': '지원 현황',
  '/demo-day/team-matching/status': '전체 매칭 현황',
  '/demo-day/project-settings/notice': '프로젝트 설정 공지',
  '/demo-day/project-settings/notice/new': '프로젝트 설정 공지 작성',
  '/demo-day/project-settings/projects': '프로젝트 관리',
  '/demo-day/project-settings/projects/new': '프로젝트 등록',
  '/demo-day/project-settings/projects/$projectId': '프로젝트 수정',
  '/demo-day/project-settings/rounds': '매칭 차수 설정',
  '/demo-day/project-settings/quota': '프로젝트 TO 관리',
};

const trimTrailingSlash = (path: string) =>
  path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;

export const getPageTitle = (routePath: string) => {
  const title = PAGE_TITLES[trimTrailingSlash(routePath)];
  return title ? `${title} | ${SERVICE_NAME}` : SERVICE_NAME;
};
