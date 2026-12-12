import {
  getGisuProjectDetailImages,
  type GisuProjectDetailImageGroup,
} from '../../lib/getGisuProjectImages';
import { GISU_PROJECT_DETAILS } from '../../model/gisuProjectDetails';
import GisuProjectDetailSection from './GisuProjectDetailSection';
import GisuProjectFlowList from './GisuProjectFlowList';
import GisuProjectImageStack from './GisuProjectImageStack';
import GisuProjectSummaryCard from './GisuProjectSummaryCard';

type GisuProjectDetailInfoProps = {
  brandProjectId: string;
  title: string;
};

const IMAGE_SECTIONS: { group: GisuProjectDetailImageGroup; title: string }[] = [
  { group: 'ia', title: 'IA' },
  { group: 'design-system', title: 'Design System' },
  { group: 'ui', title: 'UI' },
];

// 프로젝트 상세정보 탭: 서비스 이용 흐름 · 핵심 기능 · 기술 스택 + IA · Design System · UI 이미지
// 내용이 없는 섹션은 숨김
const GisuProjectDetailInfo = ({ brandProjectId, title }: GisuProjectDetailInfoProps) => {
  const { flow, features, stack } = GISU_PROJECT_DETAILS[brandProjectId] ?? {};

  return (
    // 피그마 패널 위 60, 좌우 Pad 32 · Small PC 이상 68, 섹션 간격 76 · 80 · 84
    <div className="flex flex-col gap-[76px] bg-teal-grey-50 pt-[60px] md:gap-20 md:px-8 lg:gap-[84px] lg:px-[68px]">
      {flow && flow.length > 0 && (
        <GisuProjectDetailSection title="서비스 이용 흐름">
          <GisuProjectFlowList steps={flow} />
        </GisuProjectDetailSection>
      )}
      {features && features.items.length > 0 && (
        <GisuProjectDetailSection title="핵심 기능">
          {(features.summary || features.note) && (
            <div className="mt-6 flex flex-col gap-1.5">
              {/* 피그마 요약: 14/150% · 16/140% · 18/140% */}
              {features.summary && (
                <p className="text-body-3-medium text-teal-grey-800 md:text-[16px] md:leading-[1.4] md:font-medium lg:text-[18px]">
                  {features.summary}
                </p>
              )}
              {/* 피그마 설명: Mobile Medium 12/130%, Pad Regular 13/150%, Small PC 이상 Regular 14/150% */}
              {features.note && (
                <p className="text-[12px] leading-[1.3] font-medium whitespace-pre-line text-neutral-weak-500 md:text-[13px] md:leading-[1.5] md:font-normal lg:text-[14px]">
                  {features.note}
                </p>
              )}
            </div>
          )}
          <ul className="mt-8 grid gap-3 md:grid-cols-2 md:gap-4">
            {features.items.map((item) => (
              <GisuProjectSummaryCard key={item.title} {...item} size="lg" />
            ))}
          </ul>
        </GisuProjectDetailSection>
      )}
      {stack && stack.length > 0 && (
        <GisuProjectDetailSection title="기술 스택">
          {/* 피그마 기술 스택: Mobile 1열, Pad 이상 3열. 간격 Pad까지 12, Small PC 이상 16 */}
          <ul className="mt-8 grid gap-3 md:grid-cols-3 lg:gap-4">
            {stack.map((item) => (
              <GisuProjectSummaryCard key={item.title} {...item} size="md" />
            ))}
          </ul>
        </GisuProjectDetailSection>
      )}
      {IMAGE_SECTIONS.map(({ group, title: sectionTitle }) => {
        const images = getGisuProjectDetailImages(brandProjectId, group);
        if (images.length === 0) return null;
        return (
          <GisuProjectDetailSection key={group} title={sectionTitle}>
            <GisuProjectImageStack
              images={images}
              label={`${title} ${sectionTitle}`}
              className="mt-8"
            />
          </GisuProjectDetailSection>
        );
      })}
    </div>
  );
};

export default GisuProjectDetailInfo;
