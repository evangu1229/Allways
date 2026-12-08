import CountdownRing from './CountdownRing.jsx';
import StepActions from './StepActions.jsx';
import StepHeader from './StepHeader.jsx';
import { STEP_MOTION, STEP_ORDER, nextStateOf } from './steps.js';
import { useCountdown } from './useCountdown.js';
import pageStyles from './CalibrationPage.module.css';
import styles from './StepView.module.css';

// 자세 유지 단계 (STEP01~03: 왼발 들기 · 오른발 들기 · 두 발 서기)
// 남은 시간이 0이 되면 "다음:" 버튼이 켜지고, 누르면 다음 단계로 갑니다.
// step: CalibrationStep
function HoldStep({ step }) {
  const remaining = useCountdown(step.holdSec);
  const index = STEP_ORDER.indexOf(step.id);

  return (
    <main className={pageStyles.content}>
      <StepHeader
        title={step.title}
        instruction={step.instruction}
        index={index}
        total={STEP_ORDER.length}
      />

      <div className={styles.guide}>
        <CountdownRing
          motion={STEP_MOTION[step.id]}
          totalSec={step.holdSec}
          remainingSec={remaining}
        />
        <p className={styles.emphasis}>자세를 유지해 주세요</p>
        <p className={styles.safety}>
          안전을 위해 벽이나 의자를 잡고 진행해요.
        </p>
      </div>

      <StepActions
        nextLabel={step.nextLabel}
        nextState={nextStateOf(step.id)}
        ready={remaining === 0}
      />
    </main>
  );
}

export default HoldStep;
