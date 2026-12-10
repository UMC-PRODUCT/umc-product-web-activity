const CONFIRMED_PREFIX = 'umc-activity:view-switch-banner:confirmed:';
const SEEN_PREFIX = 'umc-activity:view-switch-banner:seen:';

const readFlag = (key: string) => {
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
};

const writeFlag = (key: string) => {
  try {
    localStorage.setItem(key, 'true');
  } catch {
    return;
  }
};

export const shouldShowViewSwitchBanner = (memberId: number) =>
  !readFlag(`${CONFIRMED_PREFIX}${memberId}`) && !readFlag(`${SEEN_PREFIX}${memberId}`);

export const markViewSwitchBannerSeen = (memberId: number) =>
  writeFlag(`${SEEN_PREFIX}${memberId}`);

export const markViewSwitchBannerConfirmed = (memberId: number) =>
  writeFlag(`${CONFIRMED_PREFIX}${memberId}`);

export const resetViewSwitchBannerSeen = () => {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(SEEN_PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    return;
  }
};
