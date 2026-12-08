import Card from '../../components/Card.jsx';
import InsoleC4 from '../../components/InsoleC4.jsx';
import styles from './FootContactCard.module.css';

const FEET = [
  { side: 'left', label: '왼발' },
  { side: 'right', label: '오른발' },
];

// 지금 발이 닿는 모습 (Figma "지금 발이 닿는 모습 · 시연")
// footContact: { left, right } 발이 땅에 닿아 있으면 true
// 닿은 발: 초록 바탕 원 + 서 있는 깔창, 들린 발: 회색 바탕 원 + 닿지 않은 깔창
function FootContactCard({ footContact }) {
  return (
    <Card className={styles.card}>
      <h3 className={styles.title}>지금 발이 닿는 모습</h3>
      <div className={styles.feet}>
        {FEET.map(({ side, label }) => {
          const touching = Boolean(footContact[side]);
          return (
            <div key={side} className={styles.foot}>
              <div className={styles.picture}>
                <span
                  className={
                    touching
                      ? `${styles.circle} ${styles.touching}`
                      : styles.circle
                  }
                />
                <InsoleC4
                  side={side}
                  state={touching ? 'standing' : 'none'}
                  className={styles.insole}
                />
              </div>
              <p className={styles.name}>{label}</p>
              <p
                className={
                  touching ? `${styles.state} ${styles.stateOn}` : styles.state
                }
              >
                {touching ? '땅에 닿음' : '들려 있음'}
              </p>
            </div>
          );
        })}
      </div>
      <p className={styles.note}>발이 닿으면 해당 깔창을 강조해요.</p>
      <p className={styles.small}>시연 예시 · 실제 센서 연동 전</p>
    </Card>
  );
}

export default FootContactCard;
