import { describe, expect, it } from 'vitest';

import { INITIAL_GISU_PROJECT_FILTERS } from '../model/gisuProjectFilters';
import type { GisuProject } from '../model/types';
import { filterGisuProjects, getGisuProjectPage, sortGisuProjects } from './getGisuProjectPage';

const project = (overrides: Partial<GisuProject>): GisuProject => ({
  id: 'id',
  name: '프로젝트',
  description: '',
  parts: [],
  generation: 10,
  award: null,
  brandProjectId: null,
  thumbnailUrl: null,
  summary: {},
  ...overrides,
});

describe('sortGisuProjects', () => {
  it('대상 → 최우수상 → 우수상 → 일반, 같은 등급은 최근 기수부터', () => {
    const sorted = sortGisuProjects([
      project({ id: 'none-10', award: null, generation: 10 }),
      project({ id: 'merit-9', award: 'MERIT', generation: 9 }),
      project({ id: 'grand-8', award: 'GRAND', generation: 8 }),
      project({ id: 'merit-10', award: 'MERIT', generation: 10 }),
      project({ id: 'excellence-9', award: 'EXCELLENCE', generation: 9 }),
      project({ id: 'grand-10', award: 'GRAND', generation: 10 }),
    ]);

    expect(sorted.map(({ id }) => id)).toEqual([
      'grand-10',
      'grand-8',
      'excellence-9',
      'merit-10',
      'merit-9',
      'none-10',
    ]);
  });
});

describe('filterGisuProjects', () => {
  const projects = [
    project({ id: 'a', name: 'Muffin', generation: 10, award: 'GRAND' }),
    project({ id: 'b', name: 'POP-IT', generation: 9, award: 'MERIT' }),
    project({ id: 'c', name: 'Boogle', generation: 10, award: null }),
  ];

  it('검색어는 대소문자를 가리지 않고 프로젝트 이름에서 찾는다', () => {
    const result = filterGisuProjects(projects, '  muf ', INITIAL_GISU_PROJECT_FILTERS, null);
    expect(result.map(({ id }) => id)).toEqual(['a']);
  });

  it('기수 · 지부 · 수상 이력을 모두 만족하는 프로젝트만 남긴다', () => {
    const result = filterGisuProjects(
      projects,
      '',
      { generation: ['10'], chapter: ['1'], award: ['GRAND', 'MERIT'] },
      new Set(['a', 'c']),
    );
    expect(result.map(({ id }) => id)).toEqual(['a']);
  });

  it('지부를 골랐는데 지부별 프로젝트를 아직 모르면 아무것도 남기지 않는다', () => {
    const result = filterGisuProjects(
      projects,
      '',
      { ...INITIAL_GISU_PROJECT_FILTERS, chapter: ['1'] },
      null,
    );
    expect(result).toEqual([]);
  });

  it('수상 정보가 없는 프로젝트는 수상 이력을 고르면 빠진다', () => {
    const result = filterGisuProjects(
      projects,
      '',
      { ...INITIAL_GISU_PROJECT_FILTERS, award: ['GRAND'] },
      null,
    );
    expect(result.map(({ id }) => id)).toEqual(['a']);
  });
});

describe('getGisuProjectPage', () => {
  const projects = Array.from({ length: 13 }, (_, index) => project({ id: String(index) }));
  const base = {
    projects,
    keyword: '',
    filters: INITIAL_GISU_PROJECT_FILTERS,
    chapterProjectIds: null,
  };

  it('한 페이지 개수만큼 자르고 전체 페이지 수를 계산한다', () => {
    const result = getGisuProjectPage({ ...base, page: 2, pageSize: 6 });
    expect(result.projects).toHaveLength(6);
    expect(result.totalPages).toBe(3);
    expect(result.page).toBe(2);
  });

  it('페이지가 범위를 넘으면 마지막 페이지로 맞춘다', () => {
    const result = getGisuProjectPage({ ...base, page: 5, pageSize: 12 });
    expect(result.page).toBe(2);
    expect(result.projects).toHaveLength(1);
  });

  it('결과가 없어도 1페이지로 본다', () => {
    const result = getGisuProjectPage({ ...base, keyword: '없는 이름', page: 1, pageSize: 12 });
    expect(result).toEqual({ projects: [], page: 1, totalPages: 1 });
  });
});
