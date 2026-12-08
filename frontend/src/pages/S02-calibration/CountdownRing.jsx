import Ieumi from '../../components/Ieumi.jsx';
import glow from '../../assets/calibration/ring-glow.svg';
import track from '../../assets/calibration/ring-track.svg';
import remainingArc from '../../assets/calibration/ring-remaining.svg';
import styles from './CountdownRing.module.css';

// 이음이 + 원형 카운트다운 (Figma "Calibration / Character Ring · 3초")
// motion: 이음이 모션 / totalSec: 전체 시간 / remainingSec: 남은 시간
// 남은 시간 원은 totalSec 동안 시계 방향으로 비워집니다.
function CountdownRing({ motion, totalSec, remainingSec }) {
  return (
    <div className={styles.stage} style={{ '--ring-duration': `${totalSec}s` }}>
      {/* 그림 파일은 Figma 크기 그대로이고, 화면에서만 1.2배로 그립니다 (팀장 결정). */}
      <img className={styles.glow} src={glow} width="149" height="139" alt="" />
      <img
        className={styles.ring}
        src={track}
        width="120"
        height="120"
        alt=""
      />
      <img
        className={`${styles.ring} ${styles.remaining}`}
        src={remainingArc}
        width="120"
        height="120"
        alt=""
      />
      <p
        className={styles.time}
        role="timer"
        aria-label={`${remainingSec}초 남음`}
      >
        <span>
          <span className={styles.number}>{remainingSec}</span>
          <span className={styles.unit}>초</span>
        </span>
      </p>
      <Ieumi className={styles.ieumi} motion={motion} size={160} />
    </div>
  );
}

export default CountdownRing;
