import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  Outlet,
  redirect,
  useRouterState,
} from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import { LinkProvider } from '@umc-product/react';
import { useEffect, useRef } from 'react';

import { MOCK_CHAPTERS } from '@/entities/chapter';
import {
  matchingAffiliationQueryOptions,
  myInfoQueryOptions,
  type ServerSession,
  type Session,
  toAnalyticsUser,
  toSession,
  useSessionStore,
} from '@/entities/session';
import { clearAuthTokens, getAccessToken, getRefreshToken } from '@/shared/api/authToken';
import { ApiError } from '@/shared/api/client';
import { toId } from '@/shared/api/toId';
import { getSsoClient } from '@/shared/auth/sso-client';
import { getPageTitle } from '@/shared/config/pageTitles';
import { HOME_PATH } from '@/shared/config/teamMatchingMenu';
import {
  type AnalyticsUser,
  setAnalyticsUser,
  trackEvent,
  trackPageView,
} from '@/shared/lib/analytics';
import { RouterLink } from '@/shared/ui/RouterLink';
import { PcRecommendDialog } from '@/widgets/dialog';
import { Footer } from '@/widgets/footer';
import { Header } from '@/widgets/header';
import { ToastProvider } from '@/widgets/toast';

// 로그인 여부와 상관없이 내 정보를 부르지 않는 화면
const PUBLIC_PATHS = ['/login', '/auth/callback', '/'];
// 비로그인도 볼 수 있지만, 로그인했으면 내 정보로 세션을 채우는 화면 (이 외에는 로그인 필요)
const GUEST_PATHS = [HOME_PATH, '/guide', '/projects'];
// 아래 경로로 시작하는 화면도 비로그인 허용 (기수별 프로젝트 상세 /projects/:id)
const GUEST_PATH_PREFIXES = ['/projects/'];
const CHROME_HIDDEN_PATHS = ['/login', '/auth/callback', '/'];

// 끝의 '/'는 같은 화면으로 봄 (/guide/ → /guide)
const normalizePath = (pathname: string) =>
  pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

// 비로그인 세션 (내 정보가 없음)
const GUEST_SESSION: Session = {
  role: 'CHALLENGER',
  challengerType: null,
  chapterId: null,
  serverChapterId: null,
  memberId: null,
  gisuId: null,
};

const isSameSession = (left: Session, right: Session) =>
  left.role === right.role &&
  left.challengerType === right.challengerType &&
  left.chapterId === right.chapterId &&
  left.serverChapterId === right.serverChapterId &&
  left.memberId === right.memberId &&
  left.gisuId === right.gisuId;

let analyticsUserKey: string | undefined;

const commitAnalyticsUser = (user: AnalyticsUser | null) => {
  const key = user ? JSON.stringify(user) : '';
  if (key === analyticsUserKey) return;
  analyticsUserKey = key;
  setAnalyticsUser(user);
};

const toMatchingChapterSession = async (
  queryClient: QueryClient,
  session: ServerSession,
): Promise<ServerSession> => {
  if (session.gisuId === null) return session;
  const affiliation = await queryClient
    .ensureQueryData(matchingAffiliationQueryOptions(session.gisuId))
    .catch(() => null);
  const matchingChapterId = toId(affiliation?.matchingChapter?.id);
  if (!affiliation?.transferred || matchingChapterId === null) return session;
  return {
    ...session,
    serverChapterId: matchingChapterId,
    chapterName: affiliation.matchingChapter?.name ?? null,
  };
};

const RootComponent = () => {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const normalizedPathname = normalizePath(pathname);
  // 로그인 · 콜백 · 가이드는 앱 셸(Header) 없이 화면만 보여 깜빡임을 줄인다
  const hideChrome = CHROME_HIDDEN_PATHS.includes(normalizedPathname);
  const resolvedPathname = useRouterState({
    select: (state) => state.resolvedLocation?.pathname ?? null,
  });
  const routePath = useRouterState({
    select: (state) => state.matches[state.matches.length - 1]?.fullPath ?? '',
  });
  const pageTitle = getPageTitle(routePath);

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  const screenRef = useRef(routePath);
  useEffect(() => {
    screenRef.current = routePath;
  }, [routePath]);

  useEffect(() => {
    const seen = new WeakSet<Element>();
    const report = (element: Element) => {
      if (seen.has(element)) return;
      seen.add(element);
      trackEvent('error_shown', { screen: normalizePath(screenRef.current) || 'unknown' });
    };
    const observer = new MutationObserver((mutations) => {
      for (const { addedNodes } of mutations) {
        addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches('[role="alert"]')) report(node);
          node.querySelectorAll('[role="alert"]').forEach(report);
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (resolvedPathname === null) return;
    trackPageView(normalizePath(resolvedPathname), document.title);
  }, [resolvedPathname]);

  return (
    <LinkProvider component={RouterLink}>
      <ToastProvider>
        <div className="flex min-h-dvh flex-col">
          {!hideChrome &&
            (normalizedPathname === '/guide' ? (
              <div className="fixed top-0 left-0 z-50 w-full">
                <Header />
              </div>
            ) : (
              <Header />
            ))}
          <div className="flex flex-1 flex-col">
            <Outlet />
          </div>
          {!hideChrome && <Footer />}
        </div>
        <PcRecommendDialog />
      </ToastProvider>
      <TanStackRouterDevtools />
    </LinkProvider>
  );
};

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // 하위 라우트의 권한 확인(beforeLoad)보다 먼저 실행돼서, 화면을 그리기 전에 내 정보로 세션을 채움
  beforeLoad: async ({ context, location }) => {
    const pathname = normalizePath(location.pathname);
    // 로그인 · 콜백은 토큰 없이 들어와야 함
    if (PUBLIC_PATHS.includes(pathname)) return;

    const isGuestPath =
      GUEST_PATHS.includes(pathname) ||
      GUEST_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
    const loginRedirect = location.href;
    const toLogin = () =>
      redirect({
        to: '/login',
        search:
          loginRedirect.startsWith('/') && !loginRedirect.startsWith('//')
            ? { redirect: loginRedirect }
            : {},
      });

    // 이동할 때마다 실행되므로, 바뀌었을 때만 넣어야 뷰 선택(setSession이 초기화)이 유지됨
    const commitSession = (session: Session) => {
      const { session: current, setSession } = useSessionStore.getState();
      if (!isSameSession(current, session)) setSession(session);
    };

    if (!getAccessToken()) {
      if (getRefreshToken()) {
        try {
          await getSsoClient().renewAccessToken();
        } catch {
          clearAuthTokens();
          if (!isGuestPath) throw toLogin();
          commitSession(GUEST_SESSION);
          commitAnalyticsUser(null);
          return;
        }
      } else {
        if (!isGuestPath) throw toLogin();
        commitSession(GUEST_SESSION);
        commitAnalyticsUser(null);
        return;
      }
    }

    const myInfo = await context.queryClient
      .ensureQueryData(myInfoQueryOptions)
      .catch((error: unknown) => {
        // 토큰이 만료 · 무효면 비로그인으로 보거나(열린 화면) 다시 로그인
        if (error instanceof ApiError && error.status === 401) {
          clearAuthTokens();
          if (isGuestPath) return null;
          throw toLogin();
        }
        // 누구나 보는 화면은 내 정보를 못 불러와도(권한 · 서버 오류) 비로그인처럼 보여 줌
        if (isGuestPath) return null;
        throw error;
      });
    if (!myInfo) {
      commitSession(GUEST_SESSION);
      commitAnalyticsUser(null);
      return;
    }

    const { chapterName, ...serverSession } = await toMatchingChapterSession(
      context.queryClient,
      toSession(myInfo),
    );
    commitSession({
      ...serverSession,
      // TODO: mock 지부를 쓰는 화면이 서버 지부로 바뀌면 제거. 지금은 이름으로 mock 지부를 찾음
      chapterId: MOCK_CHAPTERS.find(({ name }) => name === chapterName)?.id ?? null,
    });
    commitAnalyticsUser(
      serverSession.memberId === null
        ? null
        : toAnalyticsUser(myInfo, {
            role: serverSession.role,
            memberId: serverSession.memberId,
            chapterName,
          }),
    );
  },
  component: RootComponent,
});
