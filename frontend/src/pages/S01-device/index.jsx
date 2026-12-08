import ScreenPlaceholder from '../../app/ScreenPlaceholder.jsx';
import { useScreenState } from '../../hooks/useScreenState.js';
import ConnectView from './ConnectView.jsx';

// S-01 기기. 상태는 ?state= 로 바꿉니다 (README 참고).
// 아직 만들지 않은 상태는 빈 페이지로 둡니다.
function DevicePage() {
  const state = useScreenState();

  if (state === 'connect') return <ConnectView />;
  return <ScreenPlaceholder screenId="S-01" screenName="기기" />;
}

export default DevicePage;
