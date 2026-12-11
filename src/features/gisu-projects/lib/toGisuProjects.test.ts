import { describe, expect, it } from 'vitest';

import { toGisuGenerations, toGisuProjects } from './toGisuProjects';

describe('toGisuGenerations', () => {
  it('기수 번호 내림차순으로 정렬한다', () => {
    // 운영 서버 실제 응답처럼 ID · 기수 번호가 문자열
    const generations = toGisuGenerations({
      content: [
        { gisuId: '5', generation: '10' },
        { gisuId: '6', generation: '11' },
      ],
    } as never);

    expect(generations).toEqual([
      { gisuId: '6', generation: 11 },
      { gisuId: '5', generation: 10 },
    ]);
  });

  it('진행 중인(활성) 기수는 뺀다', () => {
    const generations = toGisuGenerations({
      content: [
        { gisuId: '6', generation: '11', isActive: true },
        { gisuId: '5', generation: '10', isActive: false },
      ],
    } as never);

    expect(generations.map(({ generation }) => generation)).toEqual([10]);
  });
});

describe('toGisuProjects', () => {
  const generation = {
    gisuId: '5',
    generation: 10,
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

  it('서버 썸네일이 없으면 수상작만 브랜드 팀 썸네일로 채운다', () => {
    const [muffin, other] = toGisuProjects(generation, [
      { id: '11' as never, name: '머핀', thumbnailImageUrl: null as never },
      { id: '12' as never, name: '다른 프로젝트', thumbnailImageUrl: null as never },
    ]);
    // 이미지 주소는 빌드 도구가 바꿔서 파일 이름 대신 채워졌는지만 봄
    expect(muffin.thumbnailUrl).toEqual(expect.any(String));
    expect(other.thumbnailUrl).toBeNull();
  });
});
