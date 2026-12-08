import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  getAnalysisProgress,
  areWalkRecordsCleared,
  getDeviceStatus,
  getTodayWalk,
  getWeekWalks,
} from '../../api/index.js';
import { useScreenState } from '../../hooks/useScreenState.js';
import AppBar from '../../components/AppBar.jsx';
import HeroGradient from '../../components/HeroGradient.jsx';
import InsoleIndicator from '../../components/InsoleIndicator.jsx';
import TodayView from './TodayView.jsx';
import ErrorView from './ErrorView.jsx';
import AnalyzingView from './AnalyzingView.jsx';
import OneFootView from './OneFootView.jsx';
import NeedsCalibrationView from './NeedsCalibrationView.jsx';
import SensorCheckView from './SensorCheckView.jsx';
import DayMessageView from './DayMessageView.jsx';
import { formatTimeAgo } from './format.js';

// 화면 데이터를 api/에서 한 번에 받아 옵니다.
// 돌려주는 값: [{ status: 'loading' | 'ready' | 'error', data }, reload]
function useWalkData() {
  const [result, setResult] = useState({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      getTodayWalk(),
      getWeekWalks(),
      getDeviceStatus(),
      getAnalysisProgress(),
    ])
      .then(([today, week, device, analysis]) => {
        if (active)
          setResult({
            status: 'ready',
            data: { today, week, device, analysis, cleared: areWalkRecordsCleared() },
          });
      })
      .catch((error) => {
        if (import.meta.env.DEV)
          console.warn('[S-03] 걸음 기록을 받지 못했어요', error);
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

// state별 화면과 상단 그라데이션 (AGENTS.md F7, Figma 각 프레임 기준)
const VIEWS = {
  default: { gradient: 'morning-light', View: TodayView },
  experimental: {
    gradient: 'morning-light',
    View: TodayView,
    props: { experimental: true },
  },
  analyzing: { gradient: 'focus-light', View: AnalyzingView },
  // props: 화면에 더 넘길 값
  'one-foot': { gradient: 'focus-light', View: OneFootView },
  'needs-calibration': { gradient: 'focus-light', View: NeedsCalibrationView },
  'sensor-check': { gradient: 'rose-alert-light', View: SensorCheckView },
  'rest-day': {
    gradient: 'quiet-light',
    View: DayMessageView,
    props: { kind: 'rest-day' },
  },
  back: {
    gradient: 'ambient-light',
    View: DayMessageView,
    props: { kind: 'back' },
  },
};

// S-03 오늘의 걸음. 지원하는 ?state= 값은 README.md를 봅니다.
function WalkPage() {
  const requested = useScreenState();
  const [, setSearchParams] = useSearchParams();
  const [{ status, data }, reload] = useWalkData();

  const failed = status === 'error' || requested === 'error';
  // 모르는 state 값이면 기본 상태로 보여줍니다.
  const { gradient, View, props } =
    VIEWS[requested] ?? VIEWS.default;

  // "다시 시도": 다시 불러옵니다. ?state=error로 들어온 경우에는 기본 상태로 돌아갑니다.
  const retry = () => {
    if (requested === 'error') setSearchParams({}, { replace: true });
    reload();
  };

  return (
    <HeroGradient variant={failed ? 'morning-light' : gradient}>
      <AppBar
        title="오늘의 걸음"
        right={
          !failed &&
          data && !data.cleared && (
            <InsoleIndicator
              state={data.device.connection}
              time={formatTimeAgo(data.today.lastRecordedAt)}
            />
          )
        }
      />
      {failed && <ErrorView onRetry={retry} />}
      {!failed && data?.cleared && (
        <main style={{ padding: '24px', textAlign: 'center' }}>
          <h2>기록이 없습니다</h2>
          <p>기기 화면에서 새 걸음을 만들면 기록을 다시 시작할 수 있어요.</p>
        </main>
      )}
      {!failed && data && !data.cleared && <View data={data} {...props} />}
    </HeroGradient>
  );
}

export default WalkPage;
