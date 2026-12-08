import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import LoadError from './LoadError.jsx';
import { useReveal } from './useReveal.js';
import styles from './DoneView.module.css';

// 보정 완료 (state=done)
// 문구는 Figma "S-02-ST01 · 보정 완료" 그대로, 화면 구성은 S-12 "완료"(S12-my-walk/DoneView.jsx)를 따릅니다 (팀장 결정).
// 이음이가 방방 뛰는 가운데, 제목 → 결과 박스 → 버튼이 차례로 나타납니다.
// status: 'loading' | 'ready' | 'error' / data: { result: CalibrationResult }
// onRetry: 결과를 받지 못했을 때 "다시 시도"

const TITLE_MS = 300;
const CARD_MS = 900;
const BUTTON_MS = 1600;

function DoneView({ status, data, onRetry }) {
  const navigate = useNavigate();
  const { revealClass } = useReveal([TITLE_MS, CARD_MS, BUTTON_MS]);

  return (
    <main className={styles.screen}>
      <div className={styles.character}>
        <Ieumi motion="bounce" size={250} />
      </div>

      <h2 className={`${styles.title} ${revealClass(1)}`}>
        센서 보정이 끝났어요
      </h2>

      {status === 'ready' && (
        <Card className={`${styles.card} ${revealClass(2)}`}>
          <h3 className={styles.saved}>보정값 저장</h3>
          <dl className={styles.list}>
            <div className={styles.row}>
              <dt>{data.result.checkedAreas}</dt>
              <dd>{data.result.statusLabel}</dd>
            </div>
          </dl>
        </Card>
      )}

      {status === 'error' && (
        <div className={styles.card}>
          <LoadError onRetry={onRetry} />
        </div>
      )}

      <BottomActions>
        <Button
          className={`${styles.reveal} ${revealClass(3)}`}
          onClick={() => navigate(ROUTES.WALK)}
        >
          걸음 보기
        </Button>
        <Button
          variant="ghost"
          size="medium"
          className={`${styles.reveal} ${revealClass(3)}`}
          onClick={() => navigate(ROUTES.DEVICE)}
        >
          기기로
        </Button>
      </BottomActions>
    </main>
  );
}

export default DoneView;
