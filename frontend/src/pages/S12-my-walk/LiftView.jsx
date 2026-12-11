import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import {
  endCalibrationCapture,
  startCalibrationCapture,
} from '../../sensor/insole.js';
import CountdownRing from './CountdownRing.jsx';
import StepHeader from './StepHeader.jsx';
import { useReveal } from './useReveal.js';
import styles from './LiftView.module.css';

// 2단계 발 들기 (Figma 하이파이 UI "S-12-2 발 들기" 두 장: 왼발 → 오른발)
// side="left"  (state=lift)      : 들어오면 단계 막대 2번째 칸이 차오르고, 동시에 제목이 떠오릅니다.
// side="right" (state=lift-right): 막대는 이미 차 있고, 제목부터 떠오릅니다.
// 이음이가 발을 들어 올리고 든 채로 멈추면 3초 타이머가 돌아갑니다.
// 3 → 2 → 1 이 지나면 이음이가 발을 내리고(들어 올리기 영상을 거꾸로), 다음 단계 버튼이 켜집니다.
// 이음이 그림은 하이파이 UI 그대로: 마주 보고 따라 하도록 왼발 화면에 "오른발 들어 올리기",
// 오른발 화면에 "왼발 들어 올리기"를 씁니다.
// 실제 발 들기 감지는 이번 범위가 아니라서 시간이 지나면 다음으로 넘어갈 수 있게 합니다.
// 깔창이 연결돼 있으면 타이머가 도는 동안의 측정값을 그 발의 무부하 보정값으로 모읍니다.

const SIDES = {
  left: {
    foot: '왼발',
    motion: 'lift-right', // 11 오른발 들어 올리기 (하이파이 UI 그대로)
    nextLabel: '다음: 오른발 들기',
    nextState: 'lift-right',
  },
  right: {
    foot: '오른발',
    motion: 'lift-left', // 10 왼발 들어 올리기 (하이파이 UI 그대로)
    nextLabel: '다음: 까치발로 서기',
    nextState: 'tiptoe', // S-12-3 두 발 서기 · 까치발 (만들 예정)
  },
};

const HOLD_SECONDS = 3;
const TITLE_MS = 50; // 막대가 차오르기 시작할 때 같이
const IEUMI_MS = 500;
const TIMER_MS = 1100; // 타이머 · "초 남았어요" · 다음 버튼
const LIFT_FALLBACK_MS = 2600; // 영상이 안 될 때(정지 그림)도 타이머가 돌도록
const LOWER_RATE = 2; // 발 내리기: 들어 올리기(1.6초)를 두 배 빠르게 거꾸로 = 0.8초

function LiftView({ side = 'left' }) {
  const { foot, motion, nextLabel, nextState } = SIDES[side];
  const navigate = useNavigate();
  const { revealClass, count } = useReveal([TITLE_MS, IEUMI_MS, TIMER_MS]);
  const [lifted, setLifted] = useState(false); // 이음이가 발을 다 들었는지
  const [remaining, setRemaining] = useState(HOLD_SECONDS);

  useEffect(() => {
    const timer = setTimeout(() => setLifted(true), LIFT_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, []);

  const running = lifted && count >= 3;

  // 1초마다 숫자 하나씩
  useEffect(() => {
    if (!running || remaining <= 0) return undefined;
    const timer = setTimeout(() => setRemaining((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [running, remaining]);

  const done = remaining <= 0;

  // 센서가 있으면 타이머가 도는 동안 측정값을 모아 보정값으로 씁니다 (sensor/insole.js)
  useEffect(() => {
    if (!running) return undefined;
    startCalibrationCapture(`lift-${side}`);
    return undefined;
  }, [running, side]);
  useEffect(() => {
    if (done) endCalibrationCapture(`lift-${side}`);
  }, [done, side]);

  return (
    <main className={styles.screen}>
      <StepHeader step={2} name="발 들기" fill={side === 'left'} />

      <h2 className={`${styles.title} ${revealClass(1)}`}>
        의자나 벽을 잡고 {foot}을 살짝 들어 주세요
      </h2>

      <div className={`${styles.character} ${revealClass(2)}`}>
        {/* 발을 들어 올리고 든 채로 멈춤 → 3초가 지나면 거꾸로 재생해 발을 내림 */}
        <Ieumi
          motion={motion}
          size={250}
          loop={false}
          paused={count < 2}
          onEnded={() => setLifted(true)}
          reverse={done}
          reverseRate={LOWER_RATE}
        />
      </div>

      <div className={`${styles.timer} ${revealClass(3)}`}>
        <CountdownRing
          seconds={HOLD_SECONDS}
          remaining={remaining}
          running={running}
        />
        <p className={styles.caption}>초 남았어요</p>
      </div>

      <Button
        className={`${styles.next} ${revealClass(3)}`}
        disabled={!done}
        onClick={() => navigate(`${ROUTES.MY_WALK}?state=${nextState}`)}
      >
        {nextLabel}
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

export default LiftView;
