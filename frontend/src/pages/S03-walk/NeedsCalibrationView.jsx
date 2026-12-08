import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import { formatNumber } from './format.js';
import pageStyles from './WalkPage.module.css';
import styles from './NeedsCalibrationView.module.css';

// 센서 보정 전 (state=needs-calibration, Figma "S-03-ST01 · 오늘의 걸음")
// 보정 전에는 걸음 수만 보여주고, 시간대별 활동과 보행 지표는 숨깁니다.
// data: { today: WalkRecord }
function NeedsCalibrationView({ data }) {
  const { today } = data;
  const navigate = useNavigate();

  return (
    <main className={pageStyles.content}>
      <div className={styles.heading}>
        <h2 className={styles.title}>먼저 센서를 보정해 주세요</h2>
        <p className={pageStyles.lead}>보정 전에는 걸음 수만 표시해요.</p>
      </div>

      <div className={styles.character}>
        <Ieumi motion="look-around" size={120} />
      </div>

      <div className={styles.activity}>
        <p className={styles.steps}>
          오늘 기록된 걸음 · {formatNumber(today.steps)}걸음
        </p>
        {/* Figma "Activity Timeline / 기록 대기": 수치 없이 빈 막대만 */}
        <div className={styles.timeline}>
          <p className={styles.timelineTitle}>오늘의 활동 흐름</p>
          <span className={styles.timelineEmpty} aria-hidden="true" />
          <p className={styles.timelineNote}>
            보정 후 시간대별 활동을 확인할 수 있어요.
          </p>
        </div>
      </div>

      <Card className={styles.card}>
        <h3 className={styles.cardTitle}>보정 전</h3>
        <p className={styles.cardBody}>
          조건이 충족되기 전에는 관련 보행 지표를 표시하지 않아요.
        </p>
      </Card>

      <BottomActions>
        <Button onClick={() => navigate(ROUTES.CALIBRATION)}>센서 보정</Button>
      </BottomActions>
    </main>
  );
}

export default NeedsCalibrationView;
