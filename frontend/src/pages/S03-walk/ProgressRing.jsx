import styles from './ProgressRing.module.css';

const SIZE = 160;
const STROKE = 12;
const RADIUS = (SIZE - STROKE) / 2; // 74
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// 원형 진행도 (Figma S-03-CS01 "원형 진행도"). 위쪽 가운데에서 시계 방향으로 채웁니다.
// percent: 0~100 / label: 숫자 아래 글자 (예: "분석 준비 중")
function ProgressRing({ percent, label }) {
  const value = Math.min(Math.max(percent, 0), 100);

  return (
    <div
      className={styles.ring}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label={label}
    >
      <svg
        className={styles.svg}
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-hidden="true"
      >
        <circle
          className={styles.track}
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
          fill="none"
        />
        <circle
          className={styles.value}
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${(value / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
        />
      </svg>
      <span className={styles.percent}>{value}%</span>
      <span className={styles.label}>{label}</span>
    </div>
  );
}

export default ProgressRing;
