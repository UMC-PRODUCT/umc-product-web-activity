import { describe, expect, it } from 'vitest';

import type { GisuOrganizationResponse } from '../api/getGisuProjects';
import { toGisuGenerations, toGisuProjects } from './toGisuProjects';

describe('toGisuGenerations', () => {
  it('기수 번호 내림차순으로, 기수마다 지부(chapterId · chapterName 응답)를 붙인다', () => {
    // 운영 서버 실제 응답처럼 ID · 기수 번호가 문자열
    const generations = toGisuGenerations(
      {
        content: [
          { gisuId: '5', generation: '10' },
          { gisuId: '6', generation: '11' },
        ],
      } as never,
      {
        gisus: [{ gisuId: '6', chapters: [{ chapterId: '30', chapterName: '쿼카' }] }],
      } as unknown as GisuOrganizationResponse,
    );

    expect(generations).toEqual([
      { gisuId: '6', generation: 11, chapters: [{ id: '30', name: '쿼카' }] },
      { gisuId: '5', generation: 10, chapters: [] },
    ]);
  });

  it('진행 중인(활성) 기수는 뺀다', () => {
    const generations = toGisuGenerations(
      {
        content: [
          { gisuId: '6', generation: '11', isActive: true },
          { gisuId: '5', generation: '10', isActive: false },
        ],
      } as never,
      { gisus: [] },
    );

    expect(generations.map(({ generation }) => generation)).toEqual([10]);
  });
});

describe('toGisuProjects', () => {
  const generation = {
    gisuId: '5',
    generation: 10,
    chapters: [{ id: '20', name: 'Nova' }],
  };

  it('수상작 표로 수상과 브랜드 상세 ID를 붙인다', () => {
    const [muffin, other] = toGisuProjects(generation, [
      {
        id: '11' as never,
        name: '머핀',
        description: '경제 학습 서비스',
        thumbnailImageUrl: 'https://image',
        partQuotas: [{ part: 'SPRINGBOOT' }, { part: 'DESIGN' }, { part: 'WEB' }],
      },
      { id: '12' as never, name: '다른 프로젝트', thumbnailImageUrl: '' },
    ]);

    expect(muffin).toMatchObject({
      id: '11',
      generation: 10,
      award: 'GRAND',
      brandProjectId: 'muffin',
      thumbnailUrl: 'https://image',
      // PM(Plan)은 맨 앞, 나머지는 정해진 순서
      parts: ['Plan', 'Design', 'Web', 'SpringBoot'],
    });
    expect(other).toMatchObject({
      id: '12',
      award: null,
      brandProjectId: null,
      thumbnailUrl: null,
      parts: ['Plan'],
    });
  });

  it('수상작 이름이 같아도 기수가 다르면 수상으로 보지 않는다', () => {
    const [project] = toGisuProjects({ ...generation, generation: 11 }, [
      { id: '1' as never, name: '머핀' },
    ]);
    expect(project.award).toBeNull();
  });
});
