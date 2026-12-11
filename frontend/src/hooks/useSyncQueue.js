import { useCallback, useEffect, useState } from 'react';
import {
  flushSyncQueue,
  getSyncQueueStatus,
  subscribeSyncQueue,
} from '../api/syncQueue.js';
import { isServerMode } from '../api/server.js';

const ONE_MINUTE = 60 * 1000;

// 업로드 큐를 1분마다, 그리고 인터넷이 돌아올 때 보냅니다 (D-06 A · D-43 A).
// 블루투스 수집을 하는 화면(또는 앱 맨 위)에서 한 번만 씁니다.
// 블루투스 재연결 직후·동기화 버튼에서는 돌려받은 flush()를 직접 부릅니다.
// 목업 모드에서는 아무것도 하지 않고 { pending: 0, failed: 0 }을 돌려줍니다.
//
// 예: const { pending, failed, flush } = useSyncQueue();
//     pending = 아직 못 보낸 묶음 수, failed = 실패 보관함 묶음 수 (안내 문구는 화면 담당이 정함)
export function useSyncQueue({ intervalMs = ONE_MINUTE } = {}) {
  const [status, setStatus] = useState({ pending: 0, failed: 0 });

  const flush = useCallback(() => flushSyncQueue().catch(() => null), []);

  useEffect(() => {
    if (!isServerMode()) return undefined;
    let alive = true;
    const unsubscribe = subscribeSyncQueue((next) => {
      if (alive) setStatus(next);
    });
    getSyncQueueStatus().then((next) => {
      if (alive) setStatus(next);
    });
    flush();
    const timer = setInterval(flush, intervalMs);
    window.addEventListener('online', flush);
    return () => {
      alive = false;
      unsubscribe();
      clearInterval(timer);
      window.removeEventListener('online', flush);
    };
  }, [flush, intervalMs]);

  return { ...status, flush };
}
