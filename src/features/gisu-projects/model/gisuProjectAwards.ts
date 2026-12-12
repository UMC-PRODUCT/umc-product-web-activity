import type { GisuProjectAward } from './types';

export type GisuProjectAwardEntry = {
  generation: number;
  name: string; // 서버(운영) 프로젝트 이름 그대로
  award: GisuProjectAward;
  brandProjectId: string; // 브랜드 팀 레포의 프로젝트 ID. 상세 주소(/projects/:id)와 상세 데이터 · 이미지 키로 씀
  title: string; // 상세 화면 제목 (브랜드 사이트 표기)
  description: string; // 상세 화면 소개 (각 프로젝트 랜딩 첫 화면 문구)
  parts: string[];
};

const SPRING_PARTS = ['Plan', 'Design', 'Web', 'SpringBoot'];

// TODO: 서버에 수상 정보가 생기면 제거. 지금은 브랜드 팀 레포의 10기 데모데이 수상작을 기수 · 이름으로 붙임
export const GISU_PROJECT_AWARDS: GisuProjectAwardEntry[] = [
  {
    generation: 10,
    name: 'POP-IT(팝잇)',
    award: 'GRAND',
    brandProjectId: 'pop-it',
    title: 'POP-IT',
    description: '빈 공간을 빛나는 기회로',
    parts: SPRING_PARTS,
  },
  {
    generation: 10,
    name: '머핀',
    award: 'GRAND',
    brandProjectId: 'muffin',
    title: 'Muffin',
    description: '주린이들을 위한 매일 가볍게 즐기는 경제 학습 서비스',
    parts: SPRING_PARTS,
  },
  {
    generation: 10,
    name: '티칭:TeachING',
    award: 'EXCELLENCE',
    brandProjectId: 'teaching',
    title: 'TeachING',
    description: '흩어진 정보를 연결해 나만의 지식으로 만드는 AI 학습 서비스',
    parts: SPRING_PARTS,
  },
  {
    generation: 10,
    name: 'Boogle',
    award: 'EXCELLENCE',
    brandProjectId: 'boogle',
    title: 'Boogle',
    description: '매일의 장 신호, 부글이 기록해요',
    parts: ['Plan', 'Design', 'Web', 'Nest'],
  },
  {
    generation: 10,
    name: 'BRIFO',
    award: 'MERIT',
    brandProjectId: 'brifo',
    title: 'BRIFO',
    description: '게이미피케이션 기반 AI 투자 교육 플랫폼',
    parts: SPRING_PARTS,
  },
  {
    generation: 10,
    name: '책장사이',
    award: 'MERIT',
    brandProjectId: 'bookshelves',
    title: '책장사이',
    description: '한 권의 책으로 이어지는 대화와 기록',
    parts: ['Plan', 'Design', 'iOS', 'SpringBoot'],
  },
  {
    generation: 10,
    name: '슬레이투',
    award: 'MERIT',
    brandProjectId: 'slate-to',
    title: 'SLATE-TO',
    description: '영상 제작자들을 위한 All In One 협업 플랫폼',
    parts: SPRING_PARTS,
  },
  {
    generation: 10,
    name: 'MuseReview',
    award: 'MERIT',
    brandProjectId: 'muse-review',
    title: 'MuseReview',
    description: '흘러간 영감을 다시 듣다',
    parts: SPRING_PARTS,
  },
];

// 상세 주소의 ID로 수상작 찾기. 없으면 null (없는 상세 주소)
export const findGisuProjectAward = (brandProjectId: string) =>
  GISU_PROJECT_AWARDS.find((entry) => entry.brandProjectId === brandProjectId) ?? null;
