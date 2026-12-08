import Card from '../../components/Card.jsx';
import heelRegion from '../../assets/walk/heel-region.svg';
import rhythmWave from '../../assets/walk/rhythm-wave.svg';
import styles from './GaitRecordCard.module.css';

// 걸음의 리듬 그림 아래 발 이름 (Figma 위치: 파동 꼭대기 아래, 왼쪽에서 px)
const RHYTHM_FEET = [
  { label: '왼발', x: 24 },
  { label: '오른발', x: 72 },
  { label: '왼발', x: 119 },
  { label: '오른발', x: 168 },
  { label: '왼발', x: 216 },
  { label: '오른발', x: 264 },
];

// 막대 길이: 1초를 꽉 찬 막대로 봅니다 (Figma 0.61초 → 170 중 103.7)
const toBarPercent = (sec) => `${Math.min(Math.max(sec, 0), 1) * 100}%`;
const formatSec = (sec) => `${sec.toFixed(2)}초`;

function ContactRow({ label, sec, tone }) {
  return (
    <div className={styles.contactRow}>
      <span className={styles.contactLabel}>{label}</span>
      <span className={styles.track} aria-hidden="true">
        <span
          className={`${styles.fill} ${styles[tone]}`}
          style={{ width: toBarPercent(sec) }}
        />
      </span>
      <span className={styles.contactValue}>{formatSec(sec)}</span>
    </div>
  );
}

// 자세한 걸음 기록 카드 (Figma "Integrated gait story · 4 metrics")
// 두 발을 디딘 시간 / 뒤꿈치부터 닿는 걸음 / 걸음의 리듬
function GaitRecordCard({
  contactTime,
  heelStrikePercent,
  stepIntervalVariationPercent,
}) {
  const otherPercent = 100 - heelStrikePercent;

  return (
    <Card className={styles.card}>
      <div className={styles.block}>
        <h3 className={styles.subtitle}>두 발을 디딘 시간</h3>
        <ContactRow label="왼발" sec={contactTime.leftSec} tone="left" />
        <ContactRow label="오른발" sec={contactTime.rightSec} tone="right" />
        <p className={styles.meta}>
          평균 {contactTime.averageSec.toFixed(2)}초 · 좌우 차이{' '}
          {contactTime.asymmetryPercent}%
        </p>
        <p className={styles.note}>막대는 발을 땅에 댄 시간이에요.</p>
      </div>

      <hr className={styles.divider} />

      <div className={styles.heel}>
        <img src={heelRegion} alt="" aria-hidden="true" />
        <div className={styles.heelText}>
          <p className={styles.heelTitle}>뒤꿈치부터 닿는 걸음이 많아요</p>
          <span className={styles.share} aria-hidden="true">
            <span
              className={styles.shareHeel}
              style={{ width: `${heelStrikePercent}%` }}
            />
            <span
              className={styles.shareOther}
              style={{ width: `${otherPercent}%` }}
            />
          </span>
          <p className={styles.note}>
            뒤꿈치 {heelStrikePercent}% · 그 외 {otherPercent}%
          </p>
        </div>
      </div>

      <hr className={styles.divider} />

      <div className={styles.rhythm}>
        <h3 className={styles.rhythmTitle}>걸음의 리듬</h3>
        <p className={styles.note}>걸음 사이의 시간 간격을 살펴봐요.</p>
        <div className={styles.wave} aria-hidden="true">
          <img src={rhythmWave} alt="" />
          {RHYTHM_FEET.map(({ label, x }) => (
            <span key={x} className={styles.waveLabel} style={{ left: x }}>
              {label}
            </span>
          ))}
        </div>
        <p className={styles.variation}>
          간격 변동 {stepIntervalVariationPercent}% · 데모
        </p>
        <p className={styles.small}>파동 하나는 한 걸음 · 높이는 설명용</p>
      </div>

      <p className={styles.note}>이 기록만으로 건강 상태를 판단하지 않아요.</p>
    </Card>
  );
}

export default GaitRecordCard;
