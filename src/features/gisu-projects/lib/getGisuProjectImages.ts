// 브랜드 팀 레포에서 옮긴 수상작 이미지. 파일 경로의 프로젝트 폴더 · 파일 이름이 수상작 표의 brandProjectId
const imageUrls = import.meta.glob<string>(
  ['../assets/thumbnails/*.webp', '../assets/intro/*/*.webp', '../assets/detail/*/*/*.webp'],
  { eager: true, query: '?url', import: 'default' },
);

const INTRO_WIDTH = 2576;
const DETAIL_WIDTH = 2304;
const PIECE_HEIGHT = 3200;

// 긴 이미지를 높이 3200 조각으로 나눠서 마지막 조각만 높이가 다름 (레이아웃이 밀리지 않게 크기를 미리 줌)
const LAST_PIECE_HEIGHTS: Readonly<Record<string, number>> = {
  'intro/pop-it': 2952,
  'intro/muffin': 253,
  'intro/teaching': 2940,
  'intro/boogle': 1922,
  'intro/brifo': 1147,
  'intro/bookshelves': 1992,
  'intro/slate-to': 1792,
  'intro/muse-review': 2199,
  'detail/muffin/ia': 1200,
  'detail/muffin/design-system': 1904,
  'detail/muffin/ui': 3156,
  'detail/pop-it/ia': 1148,
  'detail/pop-it/design-system': 2536,
  'detail/pop-it/ui': 2072,
  'detail/teaching/ia': 1360,
  'detail/teaching/design-system': 660,
  'detail/boogle/ia': 1296,
  'detail/boogle/design-system': 1848,
  'detail/boogle/ui': 2064,
  'detail/brifo/ia': 1284,
  'detail/brifo/design-system': 2580,
  'detail/brifo/ui': 68,
  'detail/bookshelves/ia': 1296,
  'detail/bookshelves/design-system': 1924,
  'detail/bookshelves/ui': 2064,
  'detail/slate-to/ia': 1041,
  'detail/slate-to/design-system': 2504,
  'detail/slate-to/ui': 1896,
  'detail/muse-review/ia': 1573,
  'detail/muse-review/design-system': 3040,
  'detail/muse-review/ui': 2192,
};

export type GisuProjectDetailImageGroup = 'ia' | 'design-system' | 'ui';

export type GisuProjectImage = { src: string; width: number; height: number };

const getImages = (group: string, width: number): GisuProjectImage[] => {
  const urls = Object.entries(imageUrls)
    .filter(([path]) => path.includes(`/${group}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, url]) => url);

  return urls.map((src, index) => ({
    src,
    width,
    height: index === urls.length - 1 ? (LAST_PIECE_HEIGHTS[group] ?? PIECE_HEIGHT) : PIECE_HEIGHT,
  }));
};

// 서버 썸네일이 없는 수상작 카드에 대신 보여 줄 썸네일
export const getGisuProjectThumbnail = (brandProjectId: string) =>
  imageUrls[`../assets/thumbnails/${brandProjectId}.webp`] ?? null;

export const getGisuProjectIntroImages = (brandProjectId: string) =>
  getImages(`intro/${brandProjectId}`, INTRO_WIDTH);

export const getGisuProjectDetailImages = (
  brandProjectId: string,
  group: GisuProjectDetailImageGroup,
) => getImages(`detail/${brandProjectId}/${group}`, DETAIL_WIDTH);
