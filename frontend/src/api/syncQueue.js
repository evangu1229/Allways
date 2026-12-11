// 1분 묶음 보내기와 실패 시 다시 보내기 (D-06 A · D-42 A · D-43 A, 2026-12-09)
//
// 쓰는 법 (블루투스 수집 코드에서):
//   1) 1분마다 모은 걸음·이벤트를 enqueueSync({ session, steps, events })로 넣습니다.
//      동기화 버튼이면 trigger: 'sync-button'.
//   2) 보내기는 flushSyncQueue()가 합니다. hooks/useSyncQueue가 1분마다·인터넷이 돌아올 때 부르고,
//      블루투스 재연결 직후와 동기화 버튼에서는 직접 부릅니다.
//
// 규칙
// - 묶음은 IndexedDB에 넣고, 서버가 받았다고 답한 뒤에만 지웁니다 (D-42 "마지막 동기화 이후 전부").
// - 오래된 묶음부터 하나씩 보냅니다. 다시 보낼 때도 처음 만든 batchId를 그대로 써서 서버가 중복을 거릅니다.
// - 네트워크 실패·시간 초과·5xx·408·429 → 큐에 두고 다음 기회에 다시 보냅니다.
// - 그 밖의 4xx(422 형식 오류, 409 다른 참여자의 연결 등) → 다시 보내도 같으므로 "실패 보관함"으로 옮깁니다.
//   그래야 뒤의 묶음이 막히지 않습니다.
// - 서버 주소가 없는 목업 모드에서는 아무것도 넣지 않습니다.
import { isServerMode } from './server.js';
import { buildSyncBatches, sendSyncBatch } from './sync.js';

const DB_NAME = 'allways-sync';
const DB_VERSION = 1;
const PENDING = 'pending';
const FAILED = 'failed';

let dbPromise = null;
let flushing = null;
const listeners = new Set();

function hasIndexedDb() {
  return typeof indexedDB !== 'undefined';
}

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        db.createObjectStore(PENDING, { keyPath: 'seq', autoIncrement: true });
        db.createObjectStore(FAILED, { keyPath: 'seq', autoIncrement: true });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

// stores 안에서 work(가게들)를 돌리고, 트랜잭션이 끝나면 work가 돌려준 요청의 결과를 돌려줍니다.
async function run(stores, mode, work) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    const req = work(...stores.map((name) => tx.objectStore(name)));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function notify() {
  getSyncQueueStatus().then((status) => listeners.forEach((listener) => listener(status)));
}

// 다시 보내면 성공할 수도 있는 실패인지
function isRetryable(error) {
  const status = error?.status;
  if (status === undefined) return true; // 네트워크 실패, 시간 초과
  return status >= 500 || status === 408 || status === 429;
}

/**
 * 보낼 걸음·이벤트를 묶음으로 나눠 큐에 넣습니다 (상한을 넘으면 여러 묶음).
 * @param {Parameters<typeof buildSyncBatches>[0]} input
 * @returns {Promise<number>} 넣은 묶음 수. 목업 모드·보낼 것이 없으면 0
 */
export async function enqueueSync(input) {
  if (!isServerMode() || !hasIndexedDb()) return 0;
  const batches = buildSyncBatches(input);
  if (batches.length === 0) return 0;
  const queuedAt = new Date().toISOString();
  await run([PENDING], 'readwrite', (pending) => {
    batches.forEach((batch) => pending.add({ batch, queuedAt }));
  });
  notify();
  return batches.length;
}

/**
 * 큐의 묶음을 오래된 것부터 보냅니다. 이미 보내는 중이면 그 작업이 끝나기를 기다립니다.
 * @returns {Promise<{ sent: number, movedToFailed: number, pending: number, stoppedByError: boolean }>}
 */
export function flushSyncQueue() {
  if (!flushing) {
    flushing = flushOnce().finally(() => {
      flushing = null;
      notify();
    });
  }
  return flushing;
}

async function flushOnce() {
  const result = { sent: 0, movedToFailed: 0, pending: 0, stoppedByError: false };
  if (!isServerMode() || !hasIndexedDb()) return result;
  for (;;) {
    const items = await run([PENDING], 'readonly', (pending) => pending.getAll(undefined, 1));
    const item = items[0];
    if (!item) break;
    try {
      await sendSyncBatch(item.batch);
      await run([PENDING], 'readwrite', (pending) => pending.delete(item.seq));
      result.sent += 1;
    } catch (error) {
      if (isRetryable(error)) {
        result.stoppedByError = true;
        break;
      }
      await run([PENDING, FAILED], 'readwrite', (pending, failed) => {
        pending.delete(item.seq);
        failed.add({
          batch: item.batch,
          queuedAt: item.queuedAt,
          failedAt: new Date().toISOString(),
          status: error.status,
          message: String(error.message ?? error),
        });
      });
      result.movedToFailed += 1;
    }
  }
  result.pending = (await getSyncQueueStatus()).pending;
  return result;
}

/**
 * 아직 못 보낸 묶음 수와 실패 보관함의 묶음 수
 * @returns {Promise<{ pending: number, failed: number }>}
 */
export async function getSyncQueueStatus() {
  if (!hasIndexedDb()) return { pending: 0, failed: 0 };
  const pending = await run([PENDING], 'readonly', (store) => store.count());
  const failed = await run([FAILED], 'readonly', (store) => store.count());
  return { pending, failed };
}

/**
 * 실패 보관함의 묶음 (진단용). 오래된 것부터
 * @returns {Promise<Array<{ batch: import('./types.js').SyncBatch, queuedAt: string, failedAt: string, status?: number, message: string }>>}
 */
export async function getFailedSyncBatches() {
  if (!hasIndexedDb()) return [];
  const rows = await run([FAILED], 'readonly', (store) => store.getAll());
  return rows.map(({ seq: _seq, ...rest }) => rest);
}

/**
 * 이 브라우저에 남은 업로드 기록(보낼 큐·실패 보관함)을 모두 지웁니다.
 * 내 기록 지우기와 시연 후 정리(D-13 A)에서 씁니다. 지우지 않으면 지운 기록이 나중에 다시 올라갑니다.
 */
export async function clearSyncQueue() {
  if (!hasIndexedDb()) return;
  if (flushing) await flushing.catch(() => {});
  await run([PENDING, FAILED], 'readwrite', (pending, failed) => {
    pending.clear();
    failed.clear();
  });
  notify();
}

/**
 * 큐 상태가 바뀔 때마다 불립니다. 반환값을 부르면 구독을 끊습니다.
 * @param {(status: { pending: number, failed: number }) => void} listener
 */
export function subscribeSyncQueue(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
