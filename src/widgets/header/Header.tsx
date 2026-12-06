import {
  Button,
  HeaderActionButton,
  HeaderDesktop,
  HeaderHomeLink,
  HeaderMobile,
  HeaderProfileMenu,
} from '@umc-product/react';
import { useState } from 'react';

import { EXTERNAL_LINKS, openExternalLink } from '@/shared/config/externalLinks';
import { HOME_PATH } from '@/shared/config/teamMatchingMenu';

import { useHeaderModeStore } from './headerModeStore';
import { UNREGISTERED_GENERATION_VALUE } from './toProfileMenu';
import { useHeaderAuth } from './useHeaderAuth';

type HeaderNavItem = { label: string; href: string };

const NAV_ITEMS: HeaderNavItem[] = [
  { label: '기수별 프로젝트', href: '/projects' },
  { label: '데모데이 매칭', href: '/demo-day' },
  { label: '사용 가이드', href: '/guide' },
];

// 피그마 반응형: 1024 이상은 Web/Header/Desktop, 1023 이하는 햄버거 메뉴인 Web/Header/Mobile
const Header = () => {
  const isDark = useHeaderModeStore((state) => state.isDark);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname, profileMenu, showLogin, handleLogin, handleLogout } = useHeaderAuth({
    logoutReturnTo: '/guide',
    loginRedirectTo: HOME_PATH,
  });
  const mode = isDark ? 'dark' : 'light';
  const logo = <HeaderHomeLink context="activity" generation={11} href="/" />;
  const currentPath = pathname.startsWith('/demo-day') ? HOME_PATH : pathname;

  return (
    <>
      <HeaderMobile
        className="lg:hidden"
        mode={mode}
        logo={logo}
        navItems={NAV_ITEMS}
        currentPath={currentPath}
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        // 피그마 모바일 메뉴: 메뉴 아래 '문의사항'만 같은 모양으로 이어짐 (프로필 · 로그인 없음)
        actions={
          <button
            type="button"
            className="umc-header-mobile__nav-link cursor-pointer border-0 bg-transparent"
            onClick={() => {
              setMobileMenuOpen(false);
              openExternalLink(EXTERNAL_LINKS.inquiry);
            }}
          >
            문의사항
          </button>
        }
      />
      <HeaderDesktop
        className="max-lg:hidden"
        mode={mode}
        logo={logo}
        navItems={NAV_ITEMS}
        currentPath={currentPath}
        actions={
          <>
            {isDark ? (
              <div>
                {/* <Button size="sm" onClick={() => openExternalLink(EXTERNAL_LINKS.umcWebsite)}>
                UMC 바로가기
              </Button> */}
              </div>
            ) : (
              <HeaderActionButton onClick={() => openExternalLink(EXTERNAL_LINKS.inquiry)}>
                문의사항
              </HeaderActionButton>
            )}
            {showLogin ? (
              isDark ? (
                <Button size="sm" variant="weak" onClick={handleLogin}>
                  로그인
                </Button>
              ) : (
                <Button variant="weak" color="brand" size="sm" onClick={handleLogin}>
                  로그인
                </Button>
              )
            ) : (
              profileMenu && (
                <HeaderProfileMenu
                  profile={profileMenu.profile}
                  generations={profileMenu.generations.map((item) =>
                    item.value === UNREGISTERED_GENERATION_VALUE
                      ? {
                          ...item,
                          label: <span className="generation-unregistered">{item.label}</span>,
                        }
                      : item,
                  )}
                  generation={profileMenu.generation}
                  onLogout={handleLogout}
                />
              )
            )}
          </>
        }
      />
    </>
  );
};

export default Header;
