import { cn } from '@/shared/lib/cn';

import type { GisuProjectImage } from '../../lib/getGisuProjectImages';

type GisuProjectImageStackProps = {
  label: string; // 이미지 대체 텍스트 앞부분 (뒤에 순번이 붙음)
  images: GisuProjectImage[];
  eagerFirst?: boolean; // 첫 화면에 보이는 첫 조각은 바로 불러옴
  className?: string;
};

// 높이 3200으로 나눈 긴 이미지 조각을 틈 없이 이어 붙임
const GisuProjectImageStack = ({
  label,
  images,
  eagerFirst = false,
  className,
}: GisuProjectImageStackProps) => (
  <div className={cn('flex flex-col', className)}>
    {images.map(({ src, width, height }, index) => (
      <img
        key={src}
        src={src}
        alt={`${label} ${index + 1}`}
        width={width}
        height={height}
        loading={eagerFirst && index === 0 ? 'eager' : 'lazy'}
        decoding="async"
        className="block h-auto w-full"
      />
    ))}
  </div>
);

export default GisuProjectImageStack;
