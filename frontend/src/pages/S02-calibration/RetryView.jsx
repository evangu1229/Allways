import { useNavigate, useSearchParams } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import pageStyles from './CalibrationPage.module.css';
import styles from './RetryView.module.css';

// 동작 다시 확인 (state=retry, Figma "S-02-CS01 · 동작 다시 확인")
// 센서 반응이 부족했던 동작만 다시 합니다. Figma 시연 기준으로 까치발(STEP04)로 돌아갑니다.
// 실제 판정이 없어 이 화면은 주소(?state=retry)로만 들어옵니다.
function RetryView() {
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();

  return (
    <main className={pageStyles.content}>
      <div className={pageStyles.heading}>
        <h2 className={pageStyles.title}>한 번 더 확인해 볼까요?</h2>
        <p className={pageStyles.lead}>
          센서가 발의 움직임을 충분히 읽지 못했어요.
        </p>
      </div>

      <div className={`${pageStyles.character} ${styles.character}`}>
        <Ieumi motion="look-around" size={128} />
      </div>

      <Card className={styles.card}>
        <h3 className={styles.cardTitle}>센서 반응 확인 필요</h3>
        <p className={pageStyles.rowDetail}>
          의자나 벽을 잡고 해당 동작만 다시 시도해요.
        </p>
      </Card>

      <BottomActions>
        <Button onClick={() => setSearchParams({ state: 'tiptoe' })}>
          까치발 다시 확인
        </Button>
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

export default RetryView;
