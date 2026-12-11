import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import {
  endCalibrationCapture,
  startCalibrationCapture,
} from '../../sensor/insole.js';
import CountdownRing from './CountdownRing.jsx';
import StepBar from './StepBar.jsx';
import { STEP_MOTION, nextStateOf } from './steps.js';
import { useReveal } from './useReveal.js';
import styles from './HoldStep.module.css';

// 자세 유지 단계 (state=lift-left | lift-right | stand)
// 화면 구성은 S-12 "발 들기"(S12-my-walk/LiftView.jsx)를 복사했습니다 (팀장 결정).
// 1. 단계 막대가 보이고(왼발·두 발 서기 화면에서는 지금 칸이 차오름), 제목 → 이음이 → 타이머·다음 버튼이 차례로 나타납니다.
// 2. 발 들기: 이음이가 발을 들어 올리고 든 채로 멈추면 holdSec초 타이머가 돌아갑니다.
//    시간이 지나면 이음이가 발을 내리고(들어 올리기 영상을 거꾸로), 다음 버튼이 켜집니다.
//    두 발 서기: 이음이가 두 발을 땅에 둔 채 끄덕이는 동안 타이머가 돌고, 시간이 지나면 다음 버튼이 켜집니다.
// 실제 자세 감지는 이번 범위가 아니라서 시간이 지나면 다음으로 넘어갈 수 있게 합니다.
// 깔창이 연결돼 있으면 타이머가 도는 동안의 측정값을 보정값(발 듦 · 두 발로 서기)으로 모읍니다.
// step: CalibrationStep (제목·버튼 글자·유지 시간)

// 보정 단계 묶음 (첫 화면 단계 안내와 같음): 1 발 들기 · 2 두 발 서기 · 3 센서 반응 확인
const GROUP_TOTAL = 3;
const GROUPS = {
  'lift-left': { step: 1, name: '발 들기', fill: true },
  'lift-right': { step: 1, name: '발 들기', fill: false },
  stand: { step: 2, name: '두 발 서기', fill: true },
};

const TITLE_MS = 50; // 막대가 차오르기 시작할 때 같이
const IEUMI_MS = 500;
const TIMER_MS = 1100; // 타이머 · "초 남았어요" · 다음 버튼
const LIFT_FALLBACK_MS = 2600; // 영상이 안 될 때(정지 그림)도 타이머가 돌도록
const LOWER_RATE = 2; // 발 내리기: 들어 올리기(1.6초)를 두 배 빠르게 거꾸로 = 0.8초

function HoldStep({ step }) {
  const [, setSearchParams] = useSearchParams();
  const group = GROUPS[step.id];
  const isLift = step.id !== 'stand';
  const { revealClass, count } = useReveal([TITLE_MS, IEUMI_MS, TIMER_MS]);
  // 이음이가 자세를 잡았는지 (발 들기는 다 들었을 때, 두 발 서기는 처음부터)
  const [posed, setPosed] = useState(!isLift);
  const [remaining, setRemaining] = useState(step.holdSec);

  useEffect(() => {
    if (!isLift) return undefined;
    const timer = setTimeout(() => setPosed(true), LIFT_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [isLift]);

  const running = posed && count >= 3;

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
    startCalibrationCapture(step.id);
    return undefined;
  }, [running, step.id]);
  useEffect(() => {
    if (done) endCalibrationCapture(step.id);
  }, [done, step.id]);

  return (
    <main className={styles.screen}>
      <StepBar
        step={group.step}
        total={GROUP_TOTAL}
        name={group.name}
        fill={group.fill}
      />

      <h2 className={`${styles.title} ${revealClass(1)}`}>{step.title}</h2>

      <div className={`${styles.character} ${revealClass(2)}`}>
        {isLift ? (
          /* 발을 들어 올리고 든 채로 멈춤 → 시간이 지나면 거꾸로 재생해 발을 내림 */
          <Ieumi
            motion={STEP_MOTION[step.id]}
            size={250}
            loop={false}
            paused={count < 2}
            onEnded={() => setPosed(true)}
            reverse={done}
            reverseRate={LOWER_RATE}
          />
        ) : (
          <Ieumi motion={STEP_MOTION[step.id]} size={250} paused={count < 2} />
        )}
      </div>

      <div className={`${styles.timer} ${revealClass(3)}`}>
        <CountdownRing
          seconds={step.holdSec}
          remaining={remaining}
          running={running}
        />
        <p className={styles.caption}>초 남았어요</p>
      </div>

      <Button
        className={`${styles.next} ${revealClass(3)}`}
        disabled={!done}
        onClick={() => setSearchParams({ state: nextStateOf(step.id) })}
      >
        {step.nextLabel}
      </Button>

      <BottomActions>
        <Button
          variant="ghost"
          size="medium"
          onClick={() => setSearchParams({})}
        >
          그만하기
        </Button>
      </BottomActions>
    </main>
  );
}

export default HoldStep;
