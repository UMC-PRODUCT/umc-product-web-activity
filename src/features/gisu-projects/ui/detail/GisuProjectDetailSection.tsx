import type { ReactNode } from 'react';

type GisuProjectDetailSectionProps = {
  title: string;
  children: ReactNode;
};

// 상세정보 탭의 섹션 (서비스 이용 흐름 · 핵심 기능 · 기술 스택 · IA 등)
const GisuProjectDetailSection = ({ title, children }: GisuProjectDetailSectionProps) => (
  <section>
    {/* 피그마: Bold 18 · 20 · 24. 줄 높이 · 자간 Mobile · Pad 140% · -2%, Small PC 이상 135% · -1% */}
    <h2
      lang={/^[A-Za-z ]+$/.test(title) ? 'en' : undefined}
      className="text-[18px] leading-[1.4] font-bold tracking-[-0.02em] text-brand-default-600 md:text-[20px] lg:text-[24px] lg:leading-[1.35] lg:tracking-[-0.01em]"
    >
      {title}
    </h2>
    {children}
  </section>
);

export default GisuProjectDetailSection;
