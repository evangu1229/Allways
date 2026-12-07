import styles from './ExperimentalToggle.module.css';

// 실험 지표 펼치기 (Figma "S-03-E experimental")
// 모양은 LinkCard와 같지만 다른 화면으로 가지 않고, 이 화면에서 실험 지표를 펼치는 버튼입니다.
// 펼친 모습(S-03a)은 다음 작업에서 만듭니다. 지금은 onClick이 없으면 아무 일도 하지 않습니다.
function ExperimentalToggle({ expanded = false, onClick }) {
  return (
    <button
      type="button"
      className={styles.card}
      aria-expanded={expanded}
      onClick={onClick}
    >
      <span className={styles.head}>
        <span className={styles.title}>실험 지표 펼치기</span>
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
