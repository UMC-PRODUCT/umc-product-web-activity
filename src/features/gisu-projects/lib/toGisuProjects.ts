import { toId } from '@/shared/api/toId';

import type {
  GisuListResponse,
  GisuOrganizationResponse,
  GisuProjectSummary,
} from '../api/getGisuProjects';
import { GISU_PROJECT_AWARDS } from '../model/gisuProjectAwards';
import type { GisuChapter, GisuGeneration, GisuProject } from '../model/types';

type ServerPart = NonNullable<NonNullable<GisuProjectSummary['partQuotas']>[number]['part']>;

// 카드에 보일 파트 이름과 순서. PM(Plan)은 모집 인원에 없어서 항상 맨 앞에 붙임
const PART_LABELS: [ServerPart, string][] = [
  ['DESIGN', 'Design'],
  ['WEB', 'Web'],
  ['ANDROID', 'Android'],
  ['IOS', 'iOS'],
  ['NODEJS', 'Node.js'],
  ['SPRINGBOOT', 'SpringBoot'],
  ['WEB_PRODUCT_ENGINEER', 'Web PE'],
  ['MOBILE_PRODUCT_ENGINEER', 'Mobile PE'],
];

// 문서(ChapterItem)는 id · name이지만 실제 응답은 chapterId · chapterName이고 ID는 문자열
type ChapterResponseItem = { chapterId?: unknown; chapterName?: unknown };

const toParts = (partQuotas: GisuProjectSummary['partQuotas']) => {
  const parts = new Set((partQuotas ?? []).map(({ part }) => part));
  return ['Plan', ...PART_LABELS.flatMap(([part, label]) => (parts.has(part) ? [label] : []))];
};

// 기수 목록 + 기수별 지부 → 기수 번호 내림차순의 기수 목록
// 진행 중인(활성) 기수는 데모데이 전이라 빼고 끝난 기수만. 다음 기수가 시작되면 자동으로 보임
export const toGisuGenerations = (
  list: GisuListResponse,
  organization: GisuOrganizationResponse,
): GisuGeneration[] => {
  const chaptersByGisu = new Map(
    (organization.gisus ?? []).map(({ gisuId, chapters }) => [
      String(gisuId),
      ((chapters ?? []) as unknown as ChapterResponseItem[]).flatMap(
        ({ chapterId, chapterName }): GisuChapter[] => {
          const id = toId(chapterId);
          return id !== null && typeof chapterName === 'string'
            ? [{ id: String(id), name: chapterName }]
            : [];
        },
      ),
    ]),
  );

  return (list.content ?? [])
    .flatMap(({ gisuId, generation, isActive }) => {
      const id = toId(gisuId);
      const number = toId(generation);
      return id !== null && number !== null && !isActive
        ? [
            {
              gisuId: String(id),
              generation: number,
              chapters: chaptersByGisu.get(String(id)) ?? [],
            },
          ]
        : [];
    })
    .sort((a, b) => b.generation - a.generation);
};

// 서버 프로젝트 → 화면 프로젝트. 수상은 수상작 표로 채움
export const toGisuProjects = (
  { generation }: GisuGeneration,
  projects: GisuProjectSummary[],
): GisuProject[] =>
  projects.flatMap((summary) => {
    const id = toId(summary.id);
    if (id === null) return [];
    const name = summary.name ?? '';
    const award = GISU_PROJECT_AWARDS.find(
      (entry) => entry.generation === generation && entry.name === name,
    );
    return [
      {
        id: String(id),
        name,
        description: summary.description ?? '',
        parts: toParts(summary.partQuotas),
        generation,
        award: award?.award ?? null,
        brandProjectId: award?.brandProjectId ?? null,
        thumbnailUrl: summary.thumbnailImageUrl || null,
        summary,
      },
    ];
  });
