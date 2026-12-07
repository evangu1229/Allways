import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import InsoleC4 from '../../components/InsoleC4.jsx';
import focusAura from '../../assets/walk/activity-aura-focus.svg';
import StateHero from './StateHero.jsx';
import ProgressRing from './ProgressRing.jsx';
import { formatDateWithWeekday, formatNumber } from './format.js';
import styles from './StateView.module.css';

// 기록 중인 발 (Figma 시연: 왼발만 기록, 오른발은 기다리는 중).
// 상단 바 인솔 표시는 index.jsx에서 'right-off'로 맞춥니다.
const ONE_FOOT_RECORDING_SIDE = 'left';

// 한쪽 인솔만 기록 중 (state=one-foot, Figma "S-03-CS02 · 오늘의 걸음 · FULL CONTENT")
// 상태 글자는 AGENTS.md F8에 따라 "연결됨/미연결/연결 필요" 대신 "기록 중/기다리는 중"으로 씁니다.
// data: { today: WalkRecord }
function OneFootView({ data }) {
  const { today } = data;
  const navigate = useNavigate();
  const leftOn = ONE_FOOT_RECORDING_SIDE === 'left';

  return (
    <main className={styles.content}>
      <p className={styles.date}>{formatDateWithWeekday(today.date)}</p>

      <StateHero
        motion="look-around"
        aura={focusAura}
        title="한쪽 인솔만 연결됐어요"
        description="다른 쪽 인솔도 연결해 주세요."
      />

      <p className={styles.activitySummary}>
        기록된 활동 · {today.walkMinutes}분, {formatNumber(today.steps)}걸음
      </p>

      <ProgressRing label="한쪽 기록 중">
        <span className={styles.ringFeet} aria-hidden="true">
          <InsoleC4
            side="left"
            state={leftOn ? 'standing' : 'none'}
            className={`${styles.ringInsole} ${leftOn ? '' : styles.ringInsoleOff}`}
          />
          <InsoleC4
            side="right"
            state={leftOn ? 'none' : 'standing'}
            className={`${styles.ringInsole} ${leftOn ? styles.ringInsoleOff : ''}`}
          />
        </span>
        <span className={styles.ringCaption} aria-hidden="true">
          한쪽 기록 중
        </span>
      </ProgressRing>

      <div className={styles.feet}>
        <p className={leftOn ? undefined : styles.feetOff}>
          왼발 · {leftOn ? '기록 중' : '기다리는 중'}
        </p>
        <p className={leftOn ? styles.feetOff : undefined}>
          오른발 · {leftOn ? '기다리는 중' : '기록 중'}
        </p>
      </div>

      <p className={styles.note}>
        연결된 발은 계속 측정해요.
        <br />
        좌우 비교는 양발 연결 후 가능해요.
      </p>

      <BottomActions>
        <Button onClick={() => navigate(ROUTES.DEVICE)}>다른 발 연결</Button>
      </BottomActions>
    </main>
  );
}

export default OneFootView;
