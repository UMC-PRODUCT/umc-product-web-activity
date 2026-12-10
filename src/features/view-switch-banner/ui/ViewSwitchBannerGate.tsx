import { AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';

import { getViewOptions, useSessionStore } from '@/entities/session';

import {
  markViewSwitchBannerConfirmed,
  markViewSwitchBannerSeen,
  shouldShowViewSwitchBanner,
} from '../model/bannerStorage';
import ViewSwitchBanner from './ViewSwitchBanner';

const ViewSwitchBannerGate = () => {
  const session = useSessionStore((state) => state.session);
  const { memberId } = session;
  const viewOptions = getViewOptions(session);
  const [open, setOpen] = useState(
    () => memberId !== null && viewOptions.length > 0 && shouldShowViewSwitchBanner(memberId),
  );

  useEffect(() => {
    if (open && memberId !== null) markViewSwitchBannerSeen(memberId);
  }, [open, memberId]);

  const handleConfirm = () => {
    if (memberId !== null) markViewSwitchBannerConfirmed(memberId);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <ViewSwitchBanner
          viewOptions={viewOptions}
          onClose={() => setOpen(false)}
          onConfirm={handleConfirm}
        />
      )}
    </AnimatePresence>
  );
};

export default ViewSwitchBannerGate;
