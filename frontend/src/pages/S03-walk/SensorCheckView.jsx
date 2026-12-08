import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import roseAura from '../../assets/walk/activity-aura-rose.svg';
import StateHero from './StateHero.jsx';
import { formatDateWithWeekday, formatNumber } from './format.js';
import stateStyles from './StateView.module.css';
import styles from './SensorCheckView.module.css';

// 측정 상태 목록 (Figma 문구 그대로). ok: 기록된 항목인지
const MEASUREMENTS = [
  { label: '걸음 수', status: '기록됨', ok: true },
  { label: '일부 보행 지표', status: '확인 필요', ok: false },
];

// 센서 측정 확인 필요 (state=sensor-check, Figma "S-03-CS03 · 센서 측정 확인 필요")
// 걸음 수와 걸은 시간만 보여주고, 보행 지표는 센서 확인 뒤로 미룹니다.
// data: { today: WalkRecord }
function SensorCheckView({ data }) {
  const { today } = data;
  const navigate = useNavigate();

  return (
    <main className={stateStyles.content}>
      <p className={stateStyles.date}>{formatDateWithWeekday(today.date)}</p>

      <StateHero
        motion="look-around"
        aura={roseAura}
        title="센서를 확인해 주세요"
        description="일부 걸음 기록을 읽기 어려워요."
      />

      <section className={styles.activity} aria-label="오늘 기록된 활동">
        <p className={styles.caption}>오늘 기록된 활동</p>
        <div className={styles.totals}>
          <p className={styles.steps}>{formatNumber(today.steps)}걸음</p>
          <p className={styles.minutes}>{today.walkMinutes}분</p>
        </div>
      </section>

      <hr className={styles.divider} />

      <section className={styles.status}>
        <h3 className={styles.statusTitle}>측정 상태</h3>
        <ul className={styles.list}>
          {MEASUREMENTS.map(({ label, status, ok }) => (
            <li key={label} className={styles.row}>
              <span
                className={`${styles.dot} ${ok ? styles.dotOk : ''}`}
                aria-hidden="true"
              />
              <span className={styles.label}>{label}</span>
              <span className={ok ? styles.valueOk : styles.value}>
                {status}
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.caption}>
          센서를 확인한 후 보행 지표를 보여드릴게요.
        </p>
      </section>

      <BottomActions>
        <Button onClick={() => navigate(ROUTES.DEVICE)}>
          센서 상태 확인하기
        </Button>
      </BottomActions>
    </main>
  );
}

export default SensorCheckView;
