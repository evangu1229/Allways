import { useNavigate, useSearchParams } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import pageStyles from './CalibrationPage.module.css';
import styles from './IntroView.module.css';

// 보정 안내 첫 화면 (state=default, Figma "S-02 · 센서 보정")
// status: 'loading' | 'ready' | 'error' / data: { overview: CalibrationOverviewRow[] }
// onRetry: 단계 안내를 받지 못했을 때 "다시 시도"
function IntroView({ status, data, onRetry }) {
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();

  return (
    <main className={pageStyles.content}>
      <div className={pageStyles.heading}>
        <h2 className={pageStyles.title}>깔창 센서를 확인해요</h2>
        <p className={pageStyles.lead}>
          발을 들고 서는 동작으로 센서의 기준을 맞춰요.
        </p>
      </div>

      <div className={styles.character}>
        <Ieumi motion="greet" size={160} />
      </div>

      {status === 'ready' && (
        <Card as="ol" className={styles.steps}>
          {data.overview.map((row) => (
            <li key={row.title} className={styles.step}>
              <p className={styles.stepTitle}>{row.title}</p>
              <p className={styles.stepDetail}>{row.detail}</p>
            </li>
          ))}
        </Card>
      )}

      {/* Figma 프레임 없음: S-03 불러오기 실패와 같은 문구 */}
      {status === 'error' && (
        <div className={styles.error} role="alert">
          <p className={styles.errorMessage}>기록을 불러오지 못했어요</p>
          <div className={styles.errorAction}>
            <Button variant="ghost" size="medium" onClick={onRetry}>
              다시 시도
            </Button>
          </div>
        </div>
      )}

      <BottomActions>
        <Button onClick={() => setSearchParams({ state: 'lift-left' })}>
          보정 시작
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

export default IntroView;
