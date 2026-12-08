import { useEffect, useRef, useState } from 'react';
import Button from '../../components/Button.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import { useFootInput } from '../../hooks/useFootInput.js';
import bike from '../../assets/cycling/bike.svg';
import restStop from '../../assets/cycling/rest-stop.svg';
import stampPetals from '../../assets/cycling/stamp-petals.svg';
import FootIcon from './FootIcon.jsx';
import Scenery from './Scenery.jsx';
import { addPedal, arrivalSceneryOf, sceneryOf } from './cyclingRun.js';
import styles from './RideGame.module.css';

const TOAST_MS = 2500;
// 마지막 페달 뒤 쉼터 도착 화면으로 넘어가기까지 (자전거가 멈추는 시간)
const ARRIVE_DELAY_MS = 700;
// 진행 막대의 점: 출발 · 강변 · 꽃길 · 바다 (지도 앞 4곳)
const ROUTE_POINTS = 4;

// CS-02 ~ CS-06 달리기·쉼터 도착 (Figma S-09-C-02 ~ 06)
// 화면이 바뀌어도 이 컴포넌트는 그대로 남아 배경이 끊기지 않습니다.
// mode: 'ride'(달리기) | 'stamp'(쉼터 도착 도장)
// run: 한 판의 진행 (cyclingRun.js) / onRunChange(run): 페달을 밟을 때마다
// startMoving: 처음부터 달리는 중으로 보여 줄지 (주소로 바로 들어온 예시 판)
// startToast: 처음부터 "꽃길에 들어섰어요!"를 띄울지 (예시 판)
// onArrive(): 쉼터까지 다 밟았을 때 / onRest(): 여기서 쉬기 / onContinue(): 계속 달리기 / onStop(): 그만하기
function RideGame({
  game,
  run,
  mode,
  startMoving = false,
  startToast = false,
  onRunChange,
  onArrive,
  onRest,
  onContinue,
  onStop,
}) {
  const riding = mode === 'ride';
  const target = game.stops[run.next];
  const stampStop = game.stops.find((stop) => stop.id === run.lastStampId);
  const scenery = riding
    ? sceneryOf(target, run.pedals)
    : arrivalSceneryOf(stampStop ?? target);

  const [moving, setMoving] = useState(riding && startMoving);
  const [toast, setToast] = useState(() =>
    riding && startToast ? game.enterToast[scenery] : null,
  );
  const [arriving, setArriving] = useState(false);
  const idleTimer = useRef(null);
  const toastTimer = useRef(null);
  const arriveTimer = useRef(null);

  // 쉼터에서 다시 달리기 시작하면 도착 표시를 풀고 멈춘 상태로 (그리는 중에 바로 반영)
  const [lastMode, setLastMode] = useState(mode);
  if (lastMode !== mode) {
    setLastMode(mode);
    setArriving(false);
    setMoving(false);
    setToast(null);
  }

  const stopAfterIdle = () => {
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setMoving(false), game.pauseAfterMs);
  };

  // 예시 판처럼 달리는 중으로 시작하면, 밟지 않을 때 멈추도록 시계를 겸
  useEffect(() => {
    if (riding && startMoving) stopAfterIdle();
    if (startToast) {
      toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
    }
    return () => {
      clearTimeout(idleTimer.current);
      clearTimeout(toastTimer.current);
      clearTimeout(arriveTimer.current);
    };
    // 처음 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const step = (side) => {
    if (!riding || arriving) return;
    const nextRun = addPedal(run, side);
    if (nextRun === run) return; // 같은 발을 또 디딤
    onRunChange(nextRun);
    setMoving(true);
    stopAfterIdle();

    // 풍경이 바뀌는 순간 알림 (꽃길에 들어섰어요!)
    const nextScenery = sceneryOf(target, nextRun.pedals);
    const text = game.enterToast[nextScenery];
    if (nextScenery !== scenery && text) {
      setToast(text);
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
    }

    if (nextRun.pedals >= game.pedalsPerStop) {
      setArriving(true);
      clearTimeout(idleTimer.current);
      arriveTimer.current = setTimeout(() => {
        setMoving(false);
        onArrive();
      }, ARRIVE_DELAY_MS);
    }
  };
  useFootInput({ enabled: riding, onPress: step });

  const remain = Math.max(game.pedalsPerStop - run.pedals, 0);
  const paused = riding && !moving && !arriving && run.pedals > 0;
  const guide = paused ? game.guides.paused : game.guides[scenery];
  const nextFoot = run.lastFoot === 'left' ? 'right' : 'left';

  // 진행 막대: 지난 쉼터 점 + 이번 구간을 밟은 만큼 (페달마다 바로 늘어남)
  const from = Math.max(run.next - 1, 0);
  const progress = Math.min(run.pedals / game.pedalsPerStop, 1);
  const fill = ((from + progress) / (ROUTE_POINTS - 1)) * 100;

  return (
    <div className={styles.scene}>
      <Scenery scenery={scenery} moving={riding && moving} />

      {/* ── 달리기 ── */}
      <div
        className={riding ? styles.layer : `${styles.layer} ${styles.hidden}`}
        aria-hidden={!riding}
      >
        <div className={styles.top}>
          <Button
            variant="ghost"
            size="medium"
            className={styles.stopButton}
            onClick={onStop}
          >
            그만하기
          </Button>
          <p className={styles.pedalPill}>
            <span key={run.pedals} className={styles.pedalCount}>
              페달 {run.pedals}번
            </span>
          </p>
        </div>

        <div className={styles.route}>
          <div className={styles.track}>
            <div className={styles.trackFill} style={{ width: `${fill}%` }} />
            {Array.from({ length: ROUTE_POINTS }, (_, index) => (
              <span
                key={index}
                className={
                  index <= from
                    ? `${styles.point} ${styles.pointDone}`
                    : styles.point
                }
                style={{ left: `${(index / (ROUTE_POINTS - 1)) * 100}%` }}
              />
            ))}
          </div>
          <div className={styles.routeLabels}>
            <span>{game.stops[from].name}</span>
            <span className={styles.routeNext}>다음: {target.name}</span>
          </div>
        </div>

        <p className={styles.remain}>쉼터까지 {remain}번</p>

        <p
          className={
            toast ? styles.toast : `${styles.toast} ${styles.toastHidden}`
          }
          role="status"
        >
          {toast}
        </p>

        {/* 땅(화면 아래에 붙음): 자전거 탄 이음이 + 발 안내. 위치는 Figma 값 */}
        <div className={styles.land}>
          <div
            className={
              arriving
                ? `${styles.rider} ${styles.riderArriving}`
                : styles.rider
            }
            aria-hidden="true"
          >
            <Ieumi motion="cycling" size={202} paused={riding && !moving} />
          </div>

          {/* 아래 발 안내. 카드의 왼쪽 절반 = 왼발, 오른쪽 절반 = 오른발 버튼 (AGENTS.md F10) */}
          <div className={styles.guide}>
            <span className={styles.feet} aria-hidden="true">
              <FootIcon side="left" active={nextFoot === 'left'} />
              <FootIcon side="right" active={nextFoot === 'right'} />
            </span>
            <span className={styles.guideText}>
              <span
                key={guide.title}
                className={
                  scenery === 'blossom' && !paused
                    ? `${styles.guideTitle} ${styles.brand}`
                    : styles.guideTitle
                }
              >
                {guide.title}
              </span>
              <span className={styles.guideDescription}>
                {guide.description.replace('{remain}', remain)}
              </span>
            </span>
            <button
              type="button"
              className={`${styles.footButton} ${styles.footLeft}`}
              aria-label="왼발 디디기 (A 키)"
              onClick={() => step('left')}
              tabIndex={riding ? 0 : -1}
            />
            <button
              type="button"
              className={`${styles.footButton} ${styles.footRight}`}
              aria-label="오른발 디디기 (L 키)"
              onClick={() => step('right')}
              tabIndex={riding ? 0 : -1}
            />
          </div>
        </div>
      </div>

      {/* ── 쉼터 도착 도장 ── */}
      {!riding && stampStop && (
        <StampArrival
          key={stampStop.id}
          game={game}
          run={run}
          stop={stampStop}
          onRest={onRest}
          onContinue={onContinue}
        />
      )}
    </div>
  );
}

// CS-05 쉼터 도착 도장 (Figma S-09-C-05)
// 카드가 뜨고 → 도장이 쾅 찍히고 → 아래 문구가 차례로 → 버튼
function StampArrival({ game, run, stop, onRest, onContinue }) {
  const nextStop = game.stops[run.next];
  const hasNext = Boolean(nextStop?.stampName);

  return (
    <div className={styles.arrival}>
      <div className={styles.land}>
        <div className={styles.restStop} aria-hidden="true">
          <img src={restStop} alt="" />
          <span>{stop.name}</span>
        </div>
        <img className={styles.bike} src={bike} alt="" aria-hidden="true" />
        <Ieumi
          motion="look-around"
          size={202}
          className={styles.restingIeumi}
        />
      </div>

      <div className={styles.dim} aria-hidden="true" />

      <div className={styles.land}>
        <section
          className={`${styles.stampCard} ${styles[stop.key]}`}
          aria-labelledby="stamp-title"
        >
          <h1 id="stamp-title" className={styles.stampTitle}>
            {stop.name} 도착!
          </h1>
          <div className={styles.stamp} aria-hidden="true">
            <span className={styles.stampInk} />
            {stop.key === 'blossom' && (
              <img className={styles.stampPetals} src={stampPetals} alt="" />
            )}
            <span className={styles.stampName}>{stop.stampName}</span>
            <span className={styles.stampDate}>{run.stampDates[stop.id]}</span>
          </div>
          <p className={`${styles.stampMessage} ${styles.reveal1}`}>
            도장 {run.stamped.length}개째를 받았어요
          </p>
          {hasNext && (
            <p className={`${styles.stampNext} ${styles.reveal2}`}>
              다음: {nextStop.name}
              {nextStop.teaser ? ` · ${nextStop.teaser}` : ''}
            </p>
          )}
        </section>

        <div className={`${styles.arrivalActions} ${styles.reveal3}`}>
          <Button variant="secondary" onClick={onRest}>
            여기서 쉬기
          </Button>
          {hasNext && <Button onClick={onContinue}>계속 달리기</Button>}
        </div>
      </div>
    </div>
  );
}

export default RideGame;
