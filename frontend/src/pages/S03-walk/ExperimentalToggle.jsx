import styles from './ExperimentalToggle.module.css';

// 접힌 실험 지표 카드 (Figma "S-03-E experimental", 화살표는 아래)
// 모양은 LinkCard와 같지만 다른 화면으로 가지 않고, 이 화면에서 실험 지표를 펼치는 버튼입니다.
// 누르면 펼친 모습(ExperimentalCard, S-03a)으로 바뀝니다.
function ExperimentalToggle({ expanded = false, onClick }) {
  return (
    <button
      type="button"
      className={styles.card}
      aria-expanded={expanded}
      onClick={onClick}
    >
      <span className={styles.head}>
        <span className={styles.title}>실험 지표</span>
        <span className={styles.chevron} aria-hidden="true">
          ›
        </span>
      </span>
      <span className={styles.description}>
        압력 중심 궤적 · 착지 각도 좌우 차이
      </span>
    </button>
  );
}

export default ExperimentalToggle;
