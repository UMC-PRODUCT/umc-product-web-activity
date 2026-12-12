import type { GisuProjectFlowStep } from '../../model/gisuProjectDetails';

type GisuProjectFlowListProps = {
  steps: readonly GisuProjectFlowStep[];
};

// 서비스 이용 흐름: 번호 뱃지 + 단계 문구 (+ 보조 문구)
const GisuProjectFlowList = ({ steps }: GisuProjectFlowListProps) => (
  <ol className="mt-8 flex flex-col gap-6">
    {steps.map(({ text, note }, index) => (
      <li key={text} className="flex items-start gap-2.5 md:gap-3 lg:gap-3.5">
        {/* 피그마 Badge/Brand/Number: 지름 28, Medium 18, 흰 글자 */}
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-teal-grey-400 text-[18px] leading-[1.4] font-medium text-white">
          {index + 1}
        </span>
        {/* 피그마 단계 문구: 14/150% · 16/140% · 20/140%, 자간은 Small PC 이상만 -2% */}
        <p className="flex min-w-0 flex-wrap items-center gap-x-3 text-[14px] leading-[1.5] font-medium text-neutral-default-900 md:text-[16px] md:leading-[1.4] lg:text-[20px] lg:tracking-[-0.02em]">
          {text}
          {note && (
            // 피그마 보조 문구: Mobile 13/150%, Pad 이상 16/140%
            <span className="text-[13px] leading-[1.5] tracking-normal text-neutral-weak-500 md:text-[16px] md:leading-[1.4]">
              {note}
            </span>
          )}
        </p>
      </li>
    ))}
  </ol>
);

export default GisuProjectFlowList;
