import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import MetricStatusList from './MetricStatusList.jsx';
import StatusChip from './StatusChip.jsx';
import styles from './ChangePage.module.css';

// S-04a 변화 안내: 비교하는 날과 달라진 점이 있을 때
// state 'default' = Figma "S-04a · 변화 안내 · 첫 화면": 위쪽 요약만 보이고 [세부 분석 보기]로 전체(S-04a)를 엽니다.
// state 'S-04a' = Figma "S-04a · 변화 안내": 전체. 여기의 [세부 분석 보기]는 S-04c로 갑니다.
function CompareBar({ label, value, barMax, valueLabel, muted }) {
  const percent = Math.min(100, Math.round((value / barMax) * 100));
  return (
    <div className={styles.compareBarRow}>
      <span className={styles.compareBarLabel}>{label}</span>
      <div className={styles.barTrack} aria-hidden="true">
        <span
          className={`${styles.barFill} ${muted ? styles.before : styles.after}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className={styles.footSteps}>{valueLabel}</span>
    </div>
  );
}

function ChangeCard({ change, compareDay }) {
  return (
    <Card className={styles.changeCard}>
      <StatusChip tone="brand">달라졌어요</StatusChip>
      <h3 className={styles.cardTitle}>{change.summary}</h3>
      <p className={styles.caption}>{change.detail}</p>
      <CompareBar
        label={compareDay}
        value={change.before.value}
        valueLabel={change.before.label}
        barMax={change.barMax}
        muted
      />
      <CompareBar
        label="오늘"
        value={change.after.value}
        valueLabel={change.after.label}
        barMax={change.barMax}
      />
    </Card>
  );
}

function ChangedView({ data, state }) {
  const navigate = useNavigate();
  const summaryOnly = state === 'default';

  return (
    <>
      <div className={styles.hero}>
        <Ieumi motion="nod" size={120} />
        <h2 className={styles.heroTitle}>
          {data.compareDay}와 달라진 점이
          <br />
          {data.changes.length}가지 있어요
        </h2>
      </div>

      {data.changes.map((change) => (
        <ChangeCard
          key={change.id}
          change={change}
          compareDay={data.compareDay}
        />
      ))}

      {summaryOnly ? (
        <Button
          variant="secondary"
          onClick={() => navigate(`${ROUTES.CHANGE}?state=S-04a`)}
        >
          세부 분석 보기
        </Button>
      ) : (
        <>
          <MetricStatusList title="비슷한 점" metrics={data.metrics} />

          <p className={styles.note}>{data.compareDate} 걸음과 비교했어요</p>

          <section className={styles.nextStep}>
            <p className={styles.nextStepLabel}>다음 걸음</p>
            <p className={styles.nextStepText}>{data.nextStep}</p>
          </section>

          {/* Figma 순서: S-04a → S-04d → S-04c 세부 분석 */}
          <Button
            variant="secondary"
            onClick={() => navigate(`${ROUTES.CHANGE}?state=S-04c`)}
          >
            세부 분석 보기
          </Button>

          <p className={styles.note}>
            이 기록만으로 건강 상태를 판단하지 않아요.
          </p>
        </>
      )}
    </>
  );
}

export default ChangedView;
