import pageStyles from './CalibrationPage.module.css';
import styles from './StepHeader.module.css';

function segmentClass(i, index) {
  if (i < index) return styles.done;
  if (i === index) return styles.current;
  return styles.pending;
}

// 동작 단계 머리 부분 (Figma "현재 단계" + "분절 진행" + 안내 문장). STEP01~06이 같이 씁니다.
// title: 단계 제목 / instruction: 안내 문장
// index: 지금 단계 순번 (0부터) / total: 전체 단계 수
function StepHeader({ title, instruction, index, total }) {
  return (
    <div className={styles.header}>
      <div className={styles.titleRow}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.count}>
          {index + 1} / {total}
        </p>
      </div>

      {/* Figma "Calibration / Segment": 끝난 단계는 진한 초록, 지금 단계는 초록 그라데이션, 남은 단계는 연한 회녹색 */}
      <div className={styles.segments} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`${styles.segment} ${segmentClass(i, index)}`}
          />
        ))}
      </div>

      <p className={pageStyles.lead}>{instruction}</p>
    </div>
  );
}

export default StepHeader;
