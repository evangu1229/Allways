import styles from './StepProgress.module.css';

// 진행 막대 (Figma "Progress"). S-12, S-02에서 같이 씁니다.
// label: 왼쪽 글자 (예: "측정 중")
// valueText: 오른쪽 글자 (예: "12/20걸음")
// value, max: 막대가 채워지는 정도 (value / max)
function StepProgress({ label, valueText, value = 0, max = 1, className }) {
  const ratio = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  return (
    <div
      className={
        className ? `${styles.progress} ${className}` : styles.progress
      }
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(Math.max(value, 0), max)}
      aria-valuetext={[label, valueText].filter(Boolean).join(' ') || undefined}
    >
      <div className={styles.text}>
        {label && <span className={styles.label}>{label}</span>}
        {valueText && <span className={styles.value}>{valueText}</span>}
      </div>
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

export default StepProgress;
