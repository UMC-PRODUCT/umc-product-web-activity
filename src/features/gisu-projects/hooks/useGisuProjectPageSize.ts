import { useSyncExternalStore } from 'react';

// 피그마 반응형: 768 이상은 한 페이지 12개(3열 × 4 · 2열 × 6), 767 이하는 1열 6개
// 그리드 열이 바뀌는 md(48rem)와 같은 기준이어야 마지막 줄이 채워짐
const TABLET_QUERY = '(min-width: 48rem)';
const PAGE_SIZE = { tablet: 12, mobile: 6 } as const;

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(TABLET_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

const getPageSize = () =>
  window.matchMedia(TABLET_QUERY).matches ? PAGE_SIZE.tablet : PAGE_SIZE.mobile;

// 화면 폭에 맞는 기수별 프로젝트 한 페이지 개수
export const useGisuProjectPageSize = () => useSyncExternalStore(subscribe, getPageSize);
