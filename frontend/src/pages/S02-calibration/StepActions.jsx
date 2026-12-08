import { useSearchParams } from 'react-router';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';

// 동작 단계 하단 버튼 (Figma "하단 버튼 · 고정")
// nextLabel: "다음: …" 버튼 글자 (없으면 버튼을 숨김) / nextState: 누르면 갈 state
// ready: true면 "다음:" 버튼이 켜집니다.
// [그만하기]는 보정 첫 화면으로 돌아갑니다 (Figma 프로토타입 연결 기준).
function StepActions({ nextLabel, nextState, ready = false }) {
  const [, setSearchParams] = useSearchParams();

  return (
    <BottomActions>
      {nextLabel && (
        <Button
          disabled={!ready}
          onClick={() => setSearchParams({ state: nextState })}
        >
          {nextLabel}
        </Button>
      )}
      <Button variant="ghost" size="medium" onClick={() => setSearchParams({})}>
        그만하기
      </Button>
    </BottomActions>
  );
}

export default StepActions;
