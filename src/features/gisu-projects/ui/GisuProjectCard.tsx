import { Link } from '@tanstack/react-router';
import { Tag } from '@umc-product/react';

import { GISU_PROJECT_AWARD_LABEL } from '../model/gisuProjectFilters';
import type { GisuProject } from '../model/types';

type GisuProjectCardProps = {
  project: GisuProject;
  onClick?: () => void; // 상세 화면이 없는 프로젝트 (상세 모달 열기)
};

const OVERLAY_CLASS = 'absolute inset-0 z-10 cursor-pointer rounded-xl outline-none';

// 피그마 .primitive/Project Card (Usage=Public): 썸네일 + 이름 · 수상 태그 + 소개 두 줄 + 기수 · 파트
// 반응형 모든 폭에서 같은 크기의 글자 · 여백을 쓰고, 카드 폭만 그리드에 맞춰 늘어남
// 수상작은 상세 화면(/projects/:id)으로 이동하고, 그 외는 onClick (상세 모달)
const GisuProjectCard = ({ project, onClick }: GisuProjectCardProps) => {
  const { name, description, parts, generation, award, brandProjectId, thumbnailUrl } = project;

  return (
    // 피그마 Project Card/Animation: hover하면 카드가 4px 위로 올라가며 1.5px teal 테두리 (0.3s)
    // 카드가 움직여도 hover 영역이 흔들리지 않게 안 움직이는 바깥 래퍼에서 hover를 받음
    <div className="group relative flex flex-col pt-1">
      <article className="flex flex-1 flex-col overflow-hidden rounded-xl bg-white shadow-drop-neutral-2 ring-teal-200 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.5,0,0.5,1)] group-focus-within:-translate-y-1 group-focus-within:ring-2 group-hover:-translate-y-1 group-hover:ring-[1.5px] motion-reduce:transition-none">
        {/* 카드 안에 제목 · 문단이 있어 링크 · 버튼으로 감쌀 수 없어서 카드 전체를 덮는 링크 · 버튼을 둠 */}
        {brandProjectId ? (
          <Link
            to="/projects/$projectId"
            params={{ projectId: brandProjectId }}
            aria-label={`${name} 상세 보기`}
            className={OVERLAY_CLASS}
          />
        ) : (
          <button
            type="button"
            aria-label={`${name} 상세 보기`}
            onClick={onClick}
            className={OVERLAY_CLASS}
          />
        )}
        <div className="relative aspect-[2/1] w-full shrink-0 overflow-hidden bg-teal-grey-100">
          {thumbnailUrl && (
            <img
              src={thumbnailUrl}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="absolute inset-0 size-full object-cover"
            />
          )}
        </div>
        <div className="flex flex-col gap-3 px-5 py-6">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <h3 className="min-w-0 flex-1 truncate text-title-1-semibold text-teal-grey-900">
                {name}
              </h3>
              {award && (
                <Tag variant="weak" color="brand" size="md" className="shrink-0">
                  {GISU_PROJECT_AWARD_LABEL[award]}
                </Tag>
              )}
            </div>
            {/* 소개가 한 줄이어도 카드 높이가 같도록 두 줄 높이를 확보 */}
            <p className="line-clamp-2 min-h-[2lh] text-body-1-regular text-teal-grey-600">
              {description}
            </p>
          </div>
          <p className="flex min-w-0 gap-2.5 text-body-1-regular text-teal-grey-500">
            <span className="shrink-0">{generation}기</span>
            <span lang="en" className="min-w-0 truncate">
              {parts.join(' · ')}
            </span>
          </p>
        </div>
      </article>
    </div>
  );
};

export default GisuProjectCard;
