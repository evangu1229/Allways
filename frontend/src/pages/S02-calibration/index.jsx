import { useCallback, useEffect, useState } from 'react';
import {
  getCalibrationOverview,
  getDeviceStatus,
  getTodayWalk,
} from '../../api/index.js';
import { useScreenState } from '../../hooks/useScreenState.js';
import AppBar from '../../components/AppBar.jsx';
import HeroGradient from '../../components/HeroGradient.jsx';
import InsoleIndicator from '../../components/InsoleIndicator.jsx';
import IntroView from './IntroView.jsx';
import { formatTimeAgo } from './format.js';

// 화면 데이터를 api/에서 한 번에 받아 옵니다.
// 돌려주는 값: [{ status: 'loading' | 'ready' | 'error', data }, reload]
function useCalibrationData() {
  const [result, setResult] = useState({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([getCalibrationOverview(), getDeviceStatus(), getTodayWalk()])
      .then(([overview, device, today]) => {
        if (active)
          setResult({
            status: 'ready',
            data: { overview, device, lastRecordedAt: today.lastRecordedAt },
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
// 나머지 state(lift-left ~ outer-edge, done, retry)는 하나씩 추가합니다.
const VIEWS = {
  default: { gradient: 'focus-light', View: IntroView },
};

// S-02 센서 보정. 지원하는 ?state= 값은 README.md를 봅니다.
function CalibrationPage() {
  const requested = useScreenState();
  const [{ status, data }, reload] = useCalibrationData();
  // 모르는 state 값이면 기본 상태로 보여줍니다.
  const { gradient, View } = VIEWS[requested] ?? VIEWS.default;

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
      <View status={status} data={data} onRetry={reload} />
    </HeroGradient>
  );
}

export default CalibrationPage;
