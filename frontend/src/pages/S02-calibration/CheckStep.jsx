import Ieumi from '../../components/Ieumi.jsx';
import InsoleC4 from '../../components/InsoleC4.jsx';
import StepActions from './StepActions.jsx';
import StepHeader from './StepHeader.jsx';
import { STEP_INSOLE, STEP_MOTION, STEP_ORDER, nextStateOf } from './steps.js';
import { useCountdown } from './useCountdown.js';
import pageStyles from './CalibrationPage.module.css';
import styles from './StepView.module.css';

// 센서 반응 확인 단계 (STEP04~06: 까치발 · 뒤꿈치 · 바깥쪽)
// "확인 중"을 holdSec초 보여준 뒤 "다음:" 버튼이 켜집니다. 실제 판정은 하지 않습니다.
// step: CalibrationStep
function CheckStep({ step }) {
  const remaining = useCountdown(step.holdSec);
  const index = STEP_ORDER.indexOf(step.id);
  const insole = STEP_INSOLE[step.id];

  return (
    <main className={pageStyles.content}>
      <StepHeader
        title={step.title}
        instruction={step.instruction}
        index={index}
        total={STEP_ORDER.length}
      />

      <div className={styles.guide}>
        <div className={styles.checkStage}>
          <Ieumi motion={STEP_MOTION[step.id]} size={160} />
          <p className={styles.checking} role="status">
            확인 중
          </p>
        </div>
        <p className={styles.emphasis}>센서 반응 확인</p>
        <p className={styles.safety}>
          안전을 위해 벽이나 의자를 잡고 진행해요.
        </p>
      </div>

      {/* Figma "발 위치": 양발 깔창(눌리는 곳 표시) + 바닥선 */}
      <div className={styles.feet}>
        <InsoleC4 side="left" state={insole} className={styles.insole} />
        <InsoleC4 side="right" state={insole} className={styles.insole} />
      </div>

      <StepActions
        nextLabel={step.nextLabel}
        nextState={nextStateOf(step.id)}
        ready={remaining === 0}
      />
    </main>
  );
}

export default CheckStep;
