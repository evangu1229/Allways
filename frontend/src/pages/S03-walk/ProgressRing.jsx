import styles from './ProgressRing.module.css';

const SIZE = 160;
const STROKE = 12;
const RADIUS = (SIZE - STROKE) / 2; // 74
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// 원형 진행도 (Figma S-03-CS01·CS02 "원형 진행도"). 위쪽 가운데에서 시계 방향으로 채웁니다.
// percent: 0~100 (0이면 회색 바탕 원만)
// label: 화면 낭독기가 읽을 이름
// children: 원 안에 올릴 내용 (Figma 320×168 영역 기준으로 각자 위치를 정합니다)
function ProgressRing({ percent = 0, label, children }) {
  const value = Math.min(Math.max(percent, 0), 100);

  return (
    <div
      className={styles.ring}
      role={value > 0 ? 'progressbar' : undefined}
      aria-valuemin={value > 0 ? 0 : undefined}
      aria-valuemax={value > 0 ? 100 : undefined}
      aria-valuenow={value > 0 ? value : undefined}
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
        {value > 0 && (
          <circle
            className={styles.value}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE}
            fill="none"
            strokeDasharray={`${(value / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          />
        )}
      </svg>
      {children}
    </div>
  );
}

export default ProgressRing;
