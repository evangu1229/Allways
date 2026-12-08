import { useCallback, useEffect, useState } from 'react';
import {
  getCalibrationOverview,
  getCalibrationResult,
  getCalibrationSteps,
  getDeviceStatus,
  getTodayWalk,
} from '../../api/index.js';
import { useScreenState } from '../../hooks/useScreenState.js';
import AppBar from '../../components/AppBar.jsx';
import HeroGradient from '../../components/HeroGradient.jsx';
import InsoleIndicator from '../../components/InsoleIndicator.jsx';
import DoneView from './DoneView.jsx';
import IntroView from './IntroView.jsx';
import RetryView from './RetryView.jsx';
import StepView from './StepView.jsx';
import { formatTimeAgo } from './format.js';

// 화면 데이터를 api/에서 한 번에 받아 옵니다.
// 돌려주는 값: [{ status: 'loading' | 'ready' | 'error', data }, reload]
function useCalibrationData() {
  const [result, setResult] = useState({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      getCalibrationOverview(),
      getCalibrationSteps(),
      getCalibrationResult(),
      getDeviceStatus(),
      getTodayWalk(),
    ])
      .then(([overview, steps, result, device, today]) => {
        if (active)
          setResult({
            status: 'ready',
            data: {
              overview,
              steps,
              result,
              device,
              lastRecordedAt: today.lastRecordedAt,
            },
          });
      })
      .catch((error) => {
        if (import.meta.env.DEV)
          console.warn('[S-02] 보정 안내를 받지 못했어요', error);
        if (active) setResult({ status: 'error', data: null });
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setResult({ status: 'loading', data: null });
    setAttempt((n) => n + 1);
  }, []);

  return [result, reload];
}

// state별 화면과 상단 그라데이션 (Figma 하이파이 UI 각 프레임 기준)
// title: 상단 바 제목 (없으면 "센서 보정") / props: 화면에 더 넘길 값
const stepView = (stepId) => ({
  gradient: 'focus-light',
  View: StepView,
  props: { stepId },
});

const VIEWS = {
  default: { gradient: 'focus-light', View: IntroView },
  'lift-left': stepView('lift-left'),
  'lift-right': stepView('lift-right'),
  stand: stepView('stand'),
  tiptoe: stepView('tiptoe'),
  heel: stepView('heel'),
  'outer-edge': stepView('outer-edge'),
  done: { gradient: 'ambient-light', View: DoneView, title: '보정 완료' },
  retry: { gradient: 'focus-light', View: RetryView, title: '동작 다시 확인' },
};

// S-02 센서 보정. 지원하는 ?state= 값은 README.md를 봅니다.
function CalibrationPage() {
  const requested = useScreenState();
  const [{ status, data }, reload] = useCalibrationData();
  // 모르는 state 값이면 기본 상태로 보여줍니다.
  const viewKey = Object.hasOwn(VIEWS, requested) ? requested : 'default';
  const { gradient, View, props, title = '센서 보정' } = VIEWS[viewKey];

  return (
    <HeroGradient variant={gradient}>
      <AppBar
        title={title}
        right={
          data && (
            <InsoleIndicator
              state={data.device.connection}
              time={formatTimeAgo(data.lastRecordedAt)}
            />
          )
        }
      />
      {/* key: 단계를 옮기면 카운트다운이 처음부터 다시 시작하도록 새로 그립니다. */}
      <View
        key={viewKey}
        status={status}
        data={data}
        onRetry={reload}
        {...props}
      />
    </HeroGradient>
  );
}

export default CalibrationPage;
