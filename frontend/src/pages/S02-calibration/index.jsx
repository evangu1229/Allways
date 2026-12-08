import { useCallback, useEffect, useState } from 'react';
import {
  getCalibrationOverview,
  getCalibrationSteps,
  getDeviceStatus,
  getTodayWalk,
} from '../../api/index.js';
import { useScreenState } from '../../hooks/useScreenState.js';
import AppBar from '../../components/AppBar.jsx';
import HeroGradient from '../../components/HeroGradient.jsx';
import InsoleIndicator from '../../components/InsoleIndicator.jsx';
import HoldStepView from './HoldStepView.jsx';
import IntroView from './IntroView.jsx';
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
      getDeviceStatus(),
      getTodayWalk(),
    ])
      .then(([overview, steps, device, today]) => {
        if (active)
          setResult({
            status: 'ready',
            data: {
              overview,
              steps,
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
// 나머지 state(tiptoe ~ outer-edge, done, retry)는 하나씩 추가합니다.
// props: 화면에 더 넘길 값
const VIEWS = {
  default: { gradient: 'focus-light', View: IntroView },
  'lift-left': {
    gradient: 'focus-light',
    View: HoldStepView,
    props: { stepId: 'lift-left' },
  },
  'lift-right': {
    gradient: 'focus-light',
    View: HoldStepView,
    props: { stepId: 'lift-right' },
  },
  stand: {
    gradient: 'focus-light',
    View: HoldStepView,
    props: { stepId: 'stand' },
  },
};

// S-02 센서 보정. 지원하는 ?state= 값은 README.md를 봅니다.
function CalibrationPage() {
  const requested = useScreenState();
  const [{ status, data }, reload] = useCalibrationData();
  // 모르는 state 값이면 기본 상태로 보여줍니다.
  const viewKey = Object.hasOwn(VIEWS, requested) ? requested : 'default';
  const { gradient, View, props } = VIEWS[viewKey];

  return (
    <HeroGradient variant={gradient}>
      <AppBar
        title="센서 보정"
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
