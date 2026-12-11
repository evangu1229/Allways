import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import StepProgress from '../../components/StepProgress.jsx';
import {
  hasSensorSource,
  myWalkCount,
  startMyWalkCount,
  stopMyWalkCount,
} from '../../sensor/insole.js';
import { useInsole } from '../../sensor/useInsole.js';
import StepHeader from './StepHeader.jsx';
import { useReveal } from './useReveal.js';
import styles from './WalkView.module.css';

// 4단계 걷기 (state=walk, Figma 하이파이 UI "S-12-4 걷기")
// 들어오면 단계 막대 4번째 칸이 차오르고, 제목 → 이음이(걷는 중) → 진행 막대·안내·버튼이 차례로 나타납니다.
// 깔창이 연결돼 있으면(sensor/insole.js) 판정한 유효 걸음을 양발 합쳐 셉니다 (2026-12-09 결정: 양발 합계 40걸음,
// 서버 기준은 발마다 20걸음이라 한쪽이 20걸음이 안 되면 다 걸은 것으로 보지 않습니다).
// 깔창이 없으면 키보드 ← / → 를 한 번 누를 때마다 한 걸음으로 셉니다. (누르고 있어도 한 번만)
// 이음이는 키를 누를 때만 걷고(한 번에 0.5초), 누르지 않으면 그 자리에서 멈춰 있습니다.
// 40걸음(기준선, 기능명세서 REQ-05.1)을 채우면 이음이가 정면으로 서서 윙크하고(하이파이 "07 윙크하기"),
// 제목은 "잘했어요!"로 바뀌고, [내 걸음 완성]이 켜집니다.

const TOTAL_STEPS = 40;
const STEP_KEYS = ['ArrowLeft', 'ArrowRight'];
const TITLE_MS = 50; // 막대가 차오르기 시작할 때 같이
const IEUMI_MS = 500;
const PROGRESS_MS = 1100; // 진행 막대 · 안내 · 버튼. 이때부터 걸음을 셈
const STEP_MOVE_MS = 500; // 키 한 번에 이음이가 걷는 시간 (걷는 영상 2초에 여러 걸음)

function WalkView() {
  const navigate = useNavigate();
  const { revealClass, count } = useReveal([TITLE_MS, IEUMI_MS, PROGRESS_MS]);
  const [keySteps, setKeySteps] = useState(0);
  const [moving, setMoving] = useState(false); // 키를 눌러(또는 깔창 걸음이 늘어) 이음이가 걷는 중
  const stopTimer = useRef(null);
  const counting = count >= 3;
  const sensor = hasSensorSource();
  const insole = useInsole();
  // 깔창: 이 화면에 들어온 때부터의 유효 걸음을 셉니다
  useState(() => sensor && startMyWalkCount());
  const live = sensor && counting ? myWalkCount(insole) : null;
  const steps = live ? Math.min(live.total, TOTAL_STEPS) : keySteps;
  // 깔창 걸음이 최근 1.5초 안에 늘었으면 이음이가 걷는 중
  const walking = live ? insole.walking : moving;

  useEffect(() => {
    if (!counting || sensor) return undefined;
    const onKey = (event) => {
      if (event.repeat || !STEP_KEYS.includes(event.key)) return;
      event.preventDefault();
      setKeySteps((n) => Math.min(n + 1, TOTAL_STEPS));
      // 누를 때마다 0.5초 더 걷고, 더 누르지 않으면 멈춤
      setMoving(true);
      clearTimeout(stopTimer.current);
      stopTimer.current = setTimeout(() => setMoving(false), STEP_MOVE_MS);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(stopTimer.current);
    };
  }, [counting, sensor]);

  const done = live
    ? live.total >= TOTAL_STEPS && Math.min(live.left, live.right) >= TOTAL_STEPS / 2
    : steps >= TOTAL_STEPS;

  return (
    <main className={styles.screen}>
      <StepHeader step={4} name="걷기" fill />

      <h2 className={`${styles.title} ${revealClass(1)}`}>
        {done ? (
          // 다 걸으면 칭찬 문구로 바꾸고, 살짝 떠오르며 나타남
          <span key="cheer" className={styles.cheer}>
            잘했어요!
          </span>
        ) : (
          '이제 평소처럼 걸어 보세요'
        )}
      </h2>

      {/* 다 걸으면 제목 아래 안내. 자리는 처음부터 잡아 둬서 나타날 때 아래가 밀리지 않음 */}
      <p className={`${styles.sub} ${done ? styles.cheer : styles.hidden}`}>
        아래 버튼을 눌러서 걸음을 완성해요
      </p>

      <div className={`${styles.character} ${revealClass(2)}`}>
        {/* 걷는 이음이와 윙크 이음이를 같은 자리에 겹쳐 두고, 다 걸으면 윙크 쪽을 보여 줌
            (윙크 영상을 미리 불러 둬서 바뀔 때 비지 않음) */}
        <Ieumi
          motion="walking"
          size={280}
          paused={done || !walking}
          className={done ? styles.hidden : undefined}
        />
        <Ieumi
          motion="wink"
          size={280}
          paused={!done}
          className={`${styles.overlay} ${done ? '' : styles.hidden}`}
        />
      </div>

      <div className={`${styles.status} ${revealClass(3)}`}>
        <StepProgress
          className={styles.progress}
          label="기억하는 중"
          valueText={`${steps}/${TOTAL_STEPS}걸음`}
          value={steps}
          max={TOTAL_STEPS}
        />
        <p className={styles.left}>앞으로 약 {TOTAL_STEPS - steps}걸음</p>
      </div>

      <Button
        className={`${styles.next} ${revealClass(3)}`}
        disabled={!done}
        onClick={() => {
          stopMyWalkCount();
          navigate(`${ROUTES.MY_WALK}?state=done`);
        }}
      >
        내 걸음 완성
      </Button>

      <BottomActions>
        <Button
          variant="ghost"
          size="medium"
          onClick={() => navigate(ROUTES.MY_WALK)}
        >
          그만하기
        </Button>
      </BottomActions>
    </main>
  );
}

export default WalkView;
