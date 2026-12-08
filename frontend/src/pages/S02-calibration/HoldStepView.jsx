import { useSearchParams } from 'react-router';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import CountdownRing from './CountdownRing.jsx';
import LoadError from './LoadError.jsx';
import StepHeader from './StepHeader.jsx';
import { STEP_MOTION, STEP_ORDER } from './steps.js';
import { useCountdown } from './useCountdown.js';
import pageStyles from './CalibrationPage.module.css';
import styles from './HoldStepView.module.css';

// 자세 유지 단계 (state=lift-left, Figma "S-02-STEP01 · 왼발 들기")
// 남은 시간이 0이 되면 "다음:" 버튼이 켜지고, 누르면 다음 단계로 갑니다.
// stepId: 단계 이름 / status, data: { steps: CalibrationStep[] } / onRetry: 다시 불러오기
function HoldStepView({ stepId, status, data, onRetry }) {
  const [, setSearchParams] = useSearchParams();
  const step = data?.steps.find((s) => s.id === stepId);
  const stop = () => setSearchParams({});

  if (step) return <HoldStep step={step} onStop={stop} />;

  return (
    <main className={pageStyles.content}>
      {status === 'error' && <LoadError onRetry={onRetry} />}
      <BottomActions>
        <StopButton onClick={stop} />
      </BottomActions>
    </main>
  );
}

// 단계 데이터가 준비된 뒤 그립니다. 그려지는 순간 카운트다운이 시작됩니다.
function HoldStep({ step, onStop }) {
  const [, setSearchParams] = useSearchParams();
  const remaining = useCountdown(step.holdSec);
  const index = STEP_ORDER.indexOf(step.id);
  const next = STEP_ORDER[index + 1];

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
        <p className={styles.hold}>자세를 유지해 주세요</p>
        <p className={styles.safety}>
          안전을 위해 벽이나 의자를 잡고 진행해요.
        </p>
      </div>

      <BottomActions>
        <Button
          disabled={remaining > 0}
          onClick={() => setSearchParams({ state: next })}
        >
          {step.nextLabel}
        </Button>
        <StopButton onClick={onStop} />
      </BottomActions>
    </main>
  );
}

// "그만하기": 보정 첫 화면으로 돌아갑니다 (Figma 프로토타입 연결 기준).
function StopButton({ onClick }) {
  return (
    <Button variant="ghost" size="medium" onClick={onClick}>
      그만하기
    </Button>
  );
}

export default HoldStepView;
