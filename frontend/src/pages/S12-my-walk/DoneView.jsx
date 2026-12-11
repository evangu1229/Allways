import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getMyWalkSummary } from '../../api/index.js';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import HeroGradient from '../../components/HeroGradient.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import { hasSensorSource, saveMyWalkFromInsole } from '../../sensor/insole.js';
import { useReveal } from './useReveal.js';
import styles from './DoneView.module.css';

// 완료 (state=done, Figma 하이파이 UI "S-12-5 완료")
// 이음이가 방방 뛰는 가운데, 제목 → 요약 박스 → [확인] 버튼이 차례로 나타납니다.
// [확인]을 누르면 걸음 첫 화면(/walk)으로 갑니다.
// 깔창이 연결돼 있으면 걸은 기록을 먼저 보내 내 걸음을 저장하고(API-10), 저장된 값으로 요약을 보여 줍니다.

const TITLE_MS = 300;
const CARD_MS = 900;
const BUTTON_MS = 1600;

function DoneView() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const { revealClass } = useReveal([TITLE_MS, CARD_MS, BUTTON_MS]);

  useEffect(() => {
    let alive = true;
    const saving = hasSensorSource()
      ? saveMyWalkFromInsole().catch((error) => {
          // 저장하지 못하면(걸음 부족 · 서버 오류) 이전 요약을 보여 줍니다. 안내 화면은 Figma에 없음 [확인 필요]
          if (import.meta.env.DEV)
            console.warn('[S-12] 내 걸음을 저장하지 못했어요', error);
        })
      : Promise.resolve();
    saving
      .then(() => getMyWalkSummary())
      .then((data) => {
        if (alive) setSummary(data);
      });
    return () => {
      alive = false;
    };
  }, []);

  const rows = summary
    ? [
        { label: '분당 걸음 수', value: summary.stepsPerMinute },
        { label: '좌우 디디는 시간', value: summary.contactBalanceText },
        { label: '발걸음 간격', value: summary.stepIntervalText },
      ]
    : [];

  return (
    <HeroGradient variant="ambient-light">
      <main className={styles.screen}>
        <div className={styles.character}>
          <Ieumi motion="bounce" size={278} />
        </div>

        <h1 className={`${styles.title} ${revealClass(1)}`}>
          내 걸음이 만들어졌어요
        </h1>

        <Card className={`${styles.card} ${revealClass(2)}`}>
          <dl className={styles.list}>
            {rows.map(({ label, value }) => (
              <div key={label} className={styles.row}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <BottomActions>
          <Button
            className={`${styles.confirm} ${revealClass(3)}`}
            onClick={() => navigate(ROUTES.WALK)}
          >
            확인
          </Button>
        </BottomActions>
      </main>
    </HeroGradient>
  );
}

export default DoneView;
