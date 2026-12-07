import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import BottomNav from '../components/BottomNav.jsx';
import { getNavBadges } from '../api/index.js';
import { ROUTES_WITH_BOTTOM_NAV } from './routes.js';
import styles from './AppLayout.module.css';

// 폰 화면 틀. 최대 너비 430px로 가운데에 두고, 하단 탭이 있는 화면에서만 탭을 보여줍니다.
function AppLayout() {
  const { pathname } = useLocation();
  const hasBottomNav = ROUTES_WITH_BOTTOM_NAV.includes(pathname);
  const [changeBadge, setChangeBadge] = useState(0);

  // 변화 탭 배지 숫자. 못 받아 오면 배지를 숨긴 채로 둡니다 (탭 이동에는 지장 없음).
  useEffect(() => {
    let active = true;
    getNavBadges()
      .then((badges) => {
        if (active) setChangeBadge(badges.change);
      })
      .catch((error) => {
        if (import.meta.env.DEV)
          console.warn('[AppLayout] 배지 숫자를 받지 못했어요', error);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={styles.backdrop}>
      <div
        className={
          hasBottomNav ? `${styles.frame} ${styles.withNav}` : styles.frame
        }
      >
        <Outlet />
      </div>
      {hasBottomNav && <BottomNav badgeCount={changeBadge} />}
    </div>
  );
}

export default AppLayout;
