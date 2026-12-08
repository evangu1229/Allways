import ScreenPlaceholder from '../../app/ScreenPlaceholder.jsx';
import { useScreenState } from '../../hooks/useScreenState.js';
import DoneView from './DoneView.jsx';
import LiftView from './LiftView.jsx';
import PrepareView from './PrepareView.jsx';
import StandView from './StandView.jsx';
import StartView from './StartView.jsx';
import WalkView from './WalkView.jsx';

// S-12 내 걸음 만들기. 상태는 ?state= 로 바꿉니다 (README 참고).
// 아직 만들지 않은 상태는 빈 페이지로 둡니다.
function MyWalkPage() {
  const state = useScreenState();

  if (state === 'default') return <StartView />;
  if (state === 'prepare') return <PrepareView />;
  // key: 왼발 → 오른발로 넘어갈 때 타이머를 새로 시작
  if (state === 'lift') return <LiftView key="left" side="left" />;
  if (state === 'lift-right') return <LiftView key="right" side="right" />;
  // 두 발 서기 세 장: 까치발 → 뒤꿈치 → 바깥쪽 (key: 넘어갈 때마다 확인을 새로 시작)
  if (['tiptoe', 'heel', 'outer'].includes(state))
    return <StandView key={state} stand={state} />;
  if (state === 'walk') return <WalkView />;
  if (state === 'done') return <DoneView />;
  return <ScreenPlaceholder screenId="S-12" screenName="내 걸음 만들기" />;
}

export default MyWalkPage;
