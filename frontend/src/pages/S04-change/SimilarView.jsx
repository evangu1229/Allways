import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import Button from '../../components/Button.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import MetricStatusList from './MetricStatusList.jsx';
import styles from './ChangePage.module.css';

// S-04e-1 비슷해요: 걸음이 다 모였고, 비교하는 날과 달라진 점이 없을 때
// 화면 흐름도 v2.5: 걸음이 모이면 달라진 점 있으면 S-04a, 없으면 S-04e-1
function SimilarView({ data }) {
  const navigate = useNavigate();
  return (
    <>
      <div className={styles.hero}>
        <Ieumi motion="nod" size={120} />
        <h2 className={`${styles.heroTitle} ${styles.heroTitleGood}`}>
          {data.compareDay} 걸음과 비슷해요.
        </h2>
        <p className={styles.heroCopy}>{data.compareDate} 걸음과 비교했어요</p>
      </div>

      <MetricStatusList title="하나씩 보기" metrics={data.metrics} />

      <Button
        variant="secondary"
        // 요청에 따라 S-01a 기기 화면으로 연결합니다 (화면 흐름도 v2.5는 S-04c 세부 분석)
        onClick={() => navigate(ROUTES.DEVICE)}
      >
        세부 분석 보기
      </Button>

      <p className={styles.note}>이 기록만으로 건강 상태를 판단하지 않아요.</p>
    </>
  );
}

export default SimilarView;
