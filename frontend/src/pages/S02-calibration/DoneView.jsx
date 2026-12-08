import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import LoadError from './LoadError.jsx';
import pageStyles from './CalibrationPage.module.css';
import styles from './DoneView.module.css';

// 보정 완료 (state=done, Figma "S-02-ST01 · 보정 완료")
// status: 'loading' | 'ready' | 'error' / data: { result: CalibrationResult }
// onRetry: 결과를 받지 못했을 때 "다시 시도"
function DoneView({ status, data, onRetry }) {
  const navigate = useNavigate();

  return (
    <main className={`${pageStyles.content} ${styles.content}`}>
      <h2 className={pageStyles.title}>센서 보정이 끝났어요</h2>

      <div className={`${pageStyles.character} ${styles.character}`}>
        <Ieumi motion="nod" size={160} />
      </div>

      {status === 'ready' && (
        <Card className={pageStyles.softCard}>
          <h3 className={styles.saved}>보정값 저장</h3>
          <div className={pageStyles.row}>
            <p className={pageStyles.rowTitle}>{data.result.checkedAreas}</p>
            <p className={pageStyles.rowDetail}>{data.result.statusLabel}</p>
          </div>
        </Card>
      )}

      {status === 'error' && <LoadError onRetry={onRetry} />}

      <BottomActions>
        <Button onClick={() => navigate(ROUTES.WALK)}>걸음 보기</Button>
        <Button
          variant="ghost"
          size="medium"
          onClick={() => navigate(ROUTES.DEVICE)}
        >
          기기로
        </Button>
      </BottomActions>
    </main>
  );
}

export default DoneView;
