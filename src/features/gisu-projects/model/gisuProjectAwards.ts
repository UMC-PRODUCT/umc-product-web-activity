import type { GisuProjectAward } from './types';

type GisuProjectAwardEntry = {
  generation: number;
  name: string; // 서버(운영) 프로젝트 이름 그대로
  award: GisuProjectAward;
  brandProjectId: string; // 브랜드 사이트 프로젝트 상세 주소(/projects/:id)
};

// TODO: 서버에 수상 정보가 생기면 제거. 지금은 브랜드 팀 레포의 10기 데모데이 수상작을 기수 · 이름으로 붙임
export const GISU_PROJECT_AWARDS: GisuProjectAwardEntry[] = [
  { generation: 10, name: 'POP-IT(팝잇)', award: 'GRAND', brandProjectId: 'pop-it' },
  { generation: 10, name: '머핀', award: 'GRAND', brandProjectId: 'muffin' },
  { generation: 10, name: '티칭:TeachING', award: 'EXCELLENCE', brandProjectId: 'teaching' },
  { generation: 10, name: 'Boogle', award: 'EXCELLENCE', brandProjectId: 'boogle' },
  { generation: 10, name: 'BRIFO', award: 'MERIT', brandProjectId: 'brifo' },
  { generation: 10, name: '책장사이', award: 'MERIT', brandProjectId: 'bookshelves' },
  { generation: 10, name: '슬레이투', award: 'MERIT', brandProjectId: 'slate-to' },
  { generation: 10, name: 'MuseReview', award: 'MERIT', brandProjectId: 'muse-review' },
];
