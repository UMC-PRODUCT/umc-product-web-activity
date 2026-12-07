import { AppDialog } from '@umc-product/react';
import { useEffect, useState } from 'react';

const DISMISSED_KEY = 'pc-recommend-dialog-dismissed';
const NARROW_QUERY = '(max-width: 1439px)';

const PcRecommendDialog = () => {
  const [open, setOpen] = useState(
    () => window.matchMedia(NARROW_QUERY).matches && sessionStorage.getItem(DISMISSED_KEY) === null,
  );

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const viewport = window.visualViewport;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    const placeAtCenter = () => {
      if (!viewport) return;
      root.style.setProperty('--pc-dialog-left', `${viewport.offsetLeft + viewport.width / 2}px`);
      root.style.setProperty('--pc-dialog-top', `${viewport.offsetTop + viewport.height / 2}px`);
    };
    placeAtCenter();
    viewport?.addEventListener('resize', placeAtCenter);
    viewport?.addEventListener('scroll', placeAtCenter);

    return () => {
      root.style.overflow = previousOverflow;
      root.style.removeProperty('--pc-dialog-left');
      root.style.removeProperty('--pc-dialog-top');
      viewport?.removeEventListener('resize', placeAtCenter);
      viewport?.removeEventListener('scroll', placeAtCenter);
    };
  }, [open]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) sessionStorage.setItem(DISMISSED_KEY, 'true');
  };

  return (
    <AppDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="PC에서 이용해 주세요!"
      description={
        <>
          UPMS는 PC 환경에 최적화되어 있어요.
          <br />
          원활한 이용을 위해 PC로 접속해주세요.
        </>
      }
      confirmLabel="확인"
      className="top-(--pc-dialog-top,50%) left-(--pc-dialog-left,50%) [&_.umc-text-button:focus-visible]:outline-none"
    />
  );
};

export default PcRecommendDialog;
