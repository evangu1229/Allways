import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';

// 내 걸음 만들기를 그만둘 때 들어오기 바로 전 기기 화면으로 돌아갑니다.
// S-12 안에서 단계를 오갔어도 그 기록을 건너뛰고, 들어오기 직전 화면까지 한 번에 뒤로 갑니다.
// react-router는 방문 기록마다 순번(history.state.idx)을 적어 두므로, 들어올 때의 순번을 기억해 둡니다.
// 주소로 바로 들어와 돌아갈 화면이 없으면 기기 화면(/device)으로 갑니다.
export function useLeaveMyWalk() {
  const navigate = useNavigate();
  // MyWalkPage는 ?state=가 바뀌어도 그대로 있으므로, 처음 그려질 때의 순번이 들어온 자리입니다.
  const [entryIdx] = useState(() => window.history.state?.idx ?? 0);

  return () => {
    const currentIdx = window.history.state?.idx ?? entryIdx;
    if (entryIdx > 0) navigate(entryIdx - 1 - currentIdx);
    else navigate(ROUTES.DEVICE, { replace: true });
  };
}
