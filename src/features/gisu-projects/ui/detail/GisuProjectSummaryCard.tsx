import { cva } from 'class-variance-authority';

import type { GisuProjectSummaryItem } from '../../model/gisuProjectDetails';

type GisuProjectSummaryCardProps = GisuProjectSummaryItem & {
  size: 'lg' | 'md'; // lg: 핵심 기능, md: 기술 스택
};

// 피그마 Web/Project Summary/Detail Card. 그림자 #eff0f0 50%는 같은 값의 토큰이 없음
const cardVariants = cva(
  'flex flex-col gap-2 rounded-2xl bg-white shadow-[0_4px_16px_rgb(239_240_240/0.5)]',
  {
    variants: {
      size: {
        // Mobile(767 이하)만 여백 위아래 16 · 좌우 20, Pad 이상은 22 · 32
        lg: 'min-h-[144px] px-5 py-4 md:px-8 md:py-[22px]',
        md: 'min-h-[114px] px-8 py-5',
      },
    },
  },
);

const titleVariants = cva('leading-[1.4] font-semibold text-neutral-default-900', {
  variants: { size: { lg: 'text-[18px]', md: 'text-[16px]' } },
});

// 피그마 Md 설명: Medium 13/150%. caption-1-medium은 줄 높이가 145%라 임의 값
const descriptionVariants = cva('line-clamp-2 font-medium text-neutral-medium-600', {
  variants: { size: { lg: 'text-[14px] leading-[1.5]', md: 'text-[13px] leading-[1.5]' } },
});

const GisuProjectSummaryCard = ({
  title,
  description,
  apiCount,
  size,
}: GisuProjectSummaryCardProps) => (
  <li className={cardVariants({ size })}>
    <h3 className={titleVariants({ size })}>{title}</h3>
    <div className="flex flex-col gap-1">
      <p title={description} className={descriptionVariants({ size })}>
        {description}
      </p>
      {apiCount !== undefined && (
        <p className="text-[14px] leading-[1.5] font-medium text-neutral-medium-600">
          API 수 : {apiCount}
        </p>
      )}
    </div>
  </li>
);

export default GisuProjectSummaryCard;
