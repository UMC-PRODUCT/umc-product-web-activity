import { CheckIcon, CloseIcon, ExpandMoreIcon } from '@umc-product/icons';
import { Button, IconButton } from '@umc-product/react';
import { motion } from 'motion/react';
import { useId } from 'react';

import type { ViewOption } from '@/entities/session';

type ViewSwitchBannerProps = {
  viewOptions: ViewOption[];
  onClose: () => void;
  onConfirm: () => void;
};

const ViewSwitchBanner = ({ viewOptions, onClose, onConfirm }: ViewSwitchBannerProps) => {
  const titleId = useId();
  const [selectedOption, ...otherOptions] = viewOptions;

  return (
    <motion.section
      aria-labelledby={titleId}
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 24, opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fixed bottom-5 left-5 z-[calc(var(--umc-z-dimmed)-1)] flex w-[340px] flex-col gap-6 rounded-3xl bg-white p-5 shadow-drop-neutral-1"
    >
      <div className="flex flex-col gap-2.5 px-1 pt-1">
        <div className="flex items-start gap-2.5">
          <h2 id={titleId} className="flex-1 text-title-1-semibold text-teal-grey-900">
            권한 변경이 필요하신가요?
          </h2>
          <IconButton
            variant="weak"
            color="white"
            size="sm"
            icon={<CloseIcon size={20} />}
            aria-label="닫기"
            onClick={onClose}
          />
        </div>
        <p className="text-body-1-medium text-teal-grey-600">
          상단 사이드바에서 권한 전환을 할 수 있어요
          <br />
          (운영진↔챌린저)
        </p>
      </div>
      {selectedOption && (
        <div aria-hidden className="flex justify-center pb-2">
          <div className="w-[202px] drop-shadow-[0px_4.7px_9.4px_rgba(64,68,67,0.16)]">
            <div className="flex items-center justify-between rounded-[9.4px] bg-teal-grey-100 py-[4.7px] pr-[9.4px] pl-[14.1px]">
              <p className="text-[16.44px] leading-[1.5] text-teal-grey-600">
                {selectedOption.label}
              </p>
              <ExpandMoreIcon size={18.8} className="text-teal-grey-600" />
            </div>
            <div className="rounded-[9.4px] bg-white p-[2.35px]">
              <div className="flex items-center justify-between rounded-[9.4px] bg-teal-50 py-[4.7px] pr-[9.4px] pl-[14.1px] shadow-[inset_1.17px_1.17px_2.35px_0px_rgba(211,216,216,0.2)]">
                <p className="text-[16.44px] leading-[1.5] font-medium text-teal-600">
                  {selectedOption.label}
                </p>
                <CheckIcon size={18.8} className="text-teal-600" />
              </div>
              {otherOptions.map(({ value, label }) => (
                <p
                  key={value}
                  className="px-[14.1px] py-[4.7px] text-[16.44px] leading-[1.5] text-teal-grey-900"
                >
                  {label}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
      <Button size="lg" className="w-full" onClick={onConfirm}>
        확인
      </Button>
    </motion.section>
  );
};

export default ViewSwitchBanner;
