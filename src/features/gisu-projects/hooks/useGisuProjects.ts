import { useQuery } from '@tanstack/react-query';

import { toId } from '@/shared/api/toId';

import { getAllGisuProjects, getGisuChapters, getGisuList } from '../api/getGisuProjects';
import { toGisuGenerations, toGisuProjects } from '../lib/toGisuProjects';
import type { GisuGeneration, GisuProject } from '../model/types';

// 썸네일 주소가 1시간 뒤 만료되는 서명 URL이라 너무 오래 두지 않음
export const GISU_PROJECTS_STALE_TIME_MS = 5 * 60 * 1000;

type GisuProjectsData = {
  generations: GisuGeneration[]; // 프로젝트가 있는 기수만 (최신 기수부터)
  projects: GisuProject[];
};

// 서버가 짧은 시간에 요청이 몰리면 429로 거절해서, 기수별 프로젝트는 한 기수씩 차례로 부름
const loadGisuProjects = async (): Promise<GisuProjectsData> => {
  const list = await getGisuList();
  const gisuIds = (list.content ?? []).flatMap(({ gisuId }) => {
    const id = toId(gisuId);
    return id === null ? [] : [String(id)];
  });
  const organization = gisuIds.length > 0 ? await getGisuChapters(gisuIds) : { gisus: [] };

  const generations: GisuGeneration[] = [];
  const projects: GisuProject[] = [];
  for (const generation of toGisuGenerations(list, organization)) {
    const generationProjects = await getAllGisuProjects(generation.gisuId);
    if (generationProjects.length === 0) continue;
    generations.push(generation);
    projects.push(...toGisuProjects(generation, generationProjects));
  }
  return { generations, projects };
};

// 전 기수의 공개 프로젝트. 검색 · 필터 · 정렬 · 페이지는 화면에서 처리 (getGisuProjectPage)
export const useGisuProjects = () =>
  useQuery({
    queryKey: ['gisu-projects'],
    queryFn: loadGisuProjects,
    staleTime: GISU_PROJECTS_STALE_TIME_MS,
  });
