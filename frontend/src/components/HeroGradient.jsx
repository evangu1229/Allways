import { HERO_VARIANTS } from './heroVariants.js';
import styles from './HeroGradient.module.css';

// 화면 맨 위 그라데이션 배경 (S-03 첫 화면 "BG · Full-width light to white")
// variant: HERO_VARIANTS 중 하나 (화면별 기본값은 AGENTS.md F7)
// children: 그 위에 올라갈 AppBar와 화면 내용. 그라데이션은 위쪽 458px에만 깔리고,
//           아래쪽은 화면 배경색으로 자연스럽게 이어집니다.
function HeroGradient({ variant = 'morning-light', children }) {
  const background = HERO_VARIANTS.includes(variant)
    ? `var(--gradient-${variant})`
    : 'var(--gradient-morning-light)';

  return (
    <div className={styles.root}>
      <div
        className={styles.background}
        style={{ background }}
        aria-hidden="true"
      />
      {children}
    </div>
  );
}

export default HeroGradient;
