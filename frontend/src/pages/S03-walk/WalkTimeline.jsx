import styles from './WalkTimeline.module.css';

// 막대가 가장 높을 때의 높이 (Figma: 가장 긴 12분 막대가 45)
const MAX_BAR_HEIGHT = 45;
const HOUR_LABELS = ['00', '06', '12', '18', '24'];

function describe(minutesByTwoHours) {
  const parts = minutesByTwoHours
    .map((minutes, i) => ({ minutes, from: i * 2 }))
    .filter(({ minutes }) => minutes > 0)
    .map(({ minutes, from }) => `${from}시부터 ${from + 2}시까지 ${minutes}분`);
  return parts.length
    ? `2시간 단위 걷기 시간: ${parts.join(', ')}`
    : '2시간 단위 걷기 시간: 기록 없음';
}

// 오늘 걸었던 순간 (Figma "Activity Timeline · 시연 예시")
// minutesByTwoHours: 2시간 단위 걷기 시간(분) 12칸. 걸은 칸은 초록 막대, 안 걸은 칸은 낮은 회색 막대.
function WalkTimeline({ minutesByTwoHours }) {
  const max = Math.max(...minutesByTwoHours, 1);

  return (
    <div className={styles.timeline}>
      <p className={styles.title}>오늘 걸었던 순간</p>
      <div
        className={styles.chart}
        role="img"
        aria-label={describe(minutesByTwoHours)}
      >
        <div className={styles.bars}>
          {minutesByTwoHours.map((minutes, i) => (
            <span
              key={i}
              className={
                minutes > 0 ? `${styles.bar} ${styles.walked}` : styles.bar
              }
              style={
                minutes > 0
                  ? { height: (minutes / max) * MAX_BAR_HEIGHT }
                  : undefined
              }
            />
          ))}
        </div>
        <div className={styles.axis} />
        <div className={styles.hours} aria-hidden="true">
          {HOUR_LABELS.map((label) => (
            <span key={label} className={styles.hour}>
              {label}
            </span>
          ))}
        </div>
      </div>
      <p className={styles.caption}>2시간 단위 걷기 시간 · 시연 예시</p>
    </div>
  );
}

export default WalkTimeline;
