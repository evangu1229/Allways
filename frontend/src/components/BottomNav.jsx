import { NavLink, useLocation } from 'react-router';
import { ROUTES } from '../app/routes.js';
import { getGameResumePath } from '../hooks/gameResume.js';
import Badge from './Badge.jsx';
import styles from './BottomNav.module.css';

// 하단 탭 (Figma 컴포넌트 "Bottom Nav"). 아이콘 없이 글자만 씁니다.
// 걸음 탭은 /walk 아래 화면(/walk/summary)에서도 선택된 상태로 보입니다.
// 게임 탭은 하던 게임이 있으면(hooks/gameResume.js) 그 게임으로 가고, /game 아래 화면에서는 선택된 상태로 보입니다.
const TABS = [
  { label: '걸음', to: ROUTES.WALK },
  { label: '변화', to: ROUTES.CHANGE, hasBadge: true },
  { label: '게임', to: ROUTES.GAME },
  { label: '기기', to: ROUTES.DEVICE },
];

// badgeCount: 변화 탭 옆 숫자 배지. 값이 있을 때(1 이상)만 보입니다.
function BottomNav({ badgeCount }) {
  const { pathname, search } = useLocation();
  const resumePath = getGameResumePath();

  return (
    <nav className={styles.nav} aria-label="하단 탭">
      {TABS.map((tab) => {
        const isGame = tab.to === ROUTES.GAME;
        // 하던 게임 화면 안에서 누르면 지금 화면 그대로 (진행이 처음으로 돌아가지 않게)
        let to = tab.to;
        if (isGame && resumePath) {
          to = pathname === resumePath ? `${pathname}${search}` : resumePath;
        }
        const inGame =
          isGame &&
          (pathname === ROUTES.GAME || pathname.startsWith(`${ROUTES.GAME}/`));
        return (
          <NavLink
            key={tab.to}
            to={to}
            className={({ isActive }) =>
              isActive || inGame ? `${styles.tab} ${styles.active}` : styles.tab
            }
          >
            {tab.label}
            {tab.hasBadge && badgeCount > 0 && (
              <Badge type="count" count={badgeCount} />
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default BottomNav;
