import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { areWalkRecordsCleared, clearWalkRecords, getDeviceOverview } from '../../api/index.js';
import { ROUTES } from '../../app/routes.js';
import AppBar from '../../components/AppBar.jsx';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import HeroGradient from '../../components/HeroGradient.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import InsoleIndicator from '../../components/InsoleIndicator.jsx';
import InsoleMap from '../../components/InsoleMap.jsx';
import ModalDialog from '../../components/ModalDialog.jsx';
import { useScreenState } from '../../hooks/useScreenState.js';
import styles from './DevicePage.module.css';

const DEVICE_STATES = ['default', 'S-01b', 'S-01c-1', 'S-01c-2'];

const SENSOR_LABELS = {
  normal: '정상',
  broken: '단선 의심',
  saturated: '포화',
};

function Chevron({ direction = 'right' }) {
  const path = direction === 'up' ? 'M3 10 8 5l5 5' : 'M6 3l5 5-5 5';
  return (
    <svg
      className={styles.chevron}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={path} />
    </svg>
  );
}

function DeviceCard({ side, device }) {
  const label = side === 'left' ? '왼발' : '오른발';
  const statusLabel = {
    recording: '기록 중',
    waiting: '기다리는 중',
    disconnected: '연결 안됨',
  }[device.status];

  return (
    <Card className={styles.deviceCard} aria-label={`${label} 깔창`}>
      <h2 className={styles.footLabel}>{label}</h2>
      <p className={styles.batteryValue}>
        {device.batteryPercent === null ? '—' : `${device.batteryPercent}%`}
      </p>
      <div
        className={styles.batteryTrack}
        role="progressbar"
        aria-label={`${label} 배터리`}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={device.batteryPercent ?? 0}
      >
        {device.batteryPercent !== null && (
          <span
            className={`${styles.batteryFill} ${styles[device.batteryTone]}`}
            style={{ width: `${device.batteryPercent}%` }}
          />
        )}
      </div>
      <span className={`${styles.deviceStatus} ${styles[device.status]}`}>
        <span className={styles.statusDot} aria-hidden="true" />
        {statusLabel}
      </span>
      <p className={styles.receiveRate}>{device.received}</p>
    </Card>
  );
}

function DetailRow({ children, trailing, expanded, pressed, onClick }) {
  const contents = (
    <>
      <span>{children}</span>
      <span className={styles.detailTrailing}>
        {trailing}
        <Chevron direction={onClick && expanded ? 'up' : 'right'} />
      </span>
    </>
  );

  return onClick ? (
    <button
      type="button"
      className={styles.detailRow}
      onClick={onClick}
      aria-expanded={expanded}
      aria-pressed={pressed}
    >
      {contents}
    </button>
  ) : (
    <div className={styles.detailRow}>{contents}</div>
  );
}

function SensorPill({ number, status }) {
  return (
    <span className={`${styles.sensorPill} ${styles[`sensor-${status}`]}`}>
      <span aria-hidden="true">{['①', '②', '③'][number - 1]}</span>
      {SENSOR_LABELS[status]}
    </span>
  );
}

function SensorDetails({ sensors, disconnected = false }) {
  if (disconnected) {
    return (
      <div className={styles.noSensors}>
        <p>연결 없음</p>
      </div>
    );
  }

  const markers = [
    { side: 'left', number: 1, left: '19%', top: '18%' },
    { side: 'left', number: 2, left: '3%', top: '32%' },
    { side: 'left', number: 3, left: '12%', top: '76%' },
    { side: 'right', number: 1, left: '58%', top: '18%' },
    { side: 'right', number: 2, left: '76%', top: '32%' },
    { side: 'right', number: 3, left: '67%', top: '76%' },
  ];

  return (
    <div className={styles.sensorDetails}>
      <div className={styles.sensorColumn}>
        {sensors.left.map((status, index) => (
          <SensorPill key={`left-${index}`} number={index + 1} status={status} />
        ))}
      </div>
      <div className={styles.sensorMap} role="img" aria-label="양발의 센서 위치">
        <InsoleMap
          state="none"
          showLabels={false}
          legend={false}
          className={styles.insoleMap}
        />
        {markers.map((marker) => (
          <span
            key={`${marker.side}-${marker.number}`}
            className={`${styles.sensorMarker} ${styles[`sensor-${sensors[marker.side][marker.number - 1]}`]}`}
            style={{ left: marker.left, top: marker.top }}
          >
            {marker.number}
          </span>
        ))}
      </div>
      <div className={styles.sensorColumn}>
        {sensors.right.map((status, index) => (
          <SensorPill key={`right-${index}`} number={index + 1} status={status} />
        ))}
      </div>
    </div>
  );
}

function DeviceDashboard({ data, state, setScreenState }) {
  const disconnected = state === 'S-01c-2';
  const startsExpanded = state === 'S-01b' || disconnected;
  const [expanded, setExpanded] = useState(startsExpanded);
  const [thinqConnected, setThinqConnected] = useState(
    () => window.localStorage.getItem('allways.demo.thinq-connected') === 'true',
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [recordsCleared, setRecordsCleared] = useState(areWalkRecordsCleared);

  useEffect(() => setExpanded(startsExpanded), [startsExpanded]);

  const screen = (
    <>
      <AppBar
        title="기기"
        right={
          <InsoleIndicator
            state={data.indicator}
            time={data.indicator === 'both-off' ? undefined : '방금 전'}
          />
        }
      />
      <main className={styles.content}>
        <p className={styles.headline}>{data.title}</p>
        <div className={styles.deviceGrid}>
          <DeviceCard side="left" device={data.left} />
          <DeviceCard side="right" device={data.right} />
        </div>

        <DetailRow
          onClick={() => {
            const next = !thinqConnected;
            window.localStorage.setItem('allways.demo.thinq-connected', String(next));
            setThinqConnected(next);
          }}
          trailing={thinqConnected ? '연동됨' : undefined}
          pressed={thinqConnected}
        >
          ThinQ {state === 'S-01b' ? '진단하기' : thinqConnected ? '연동 해제' : '연동하기'}
        </DetailRow>

        <section
          className={`${styles.sensorSection} ${expanded ? styles.expanded : ''}`}
        >
          <DetailRow
            trailing={data.sensorSummary}
            expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            센서별 상태
          </DetailRow>
          {expanded && (
            <div className={styles.sensorPanel}>
              {disconnected ? (
                <SensorDetails disconnected />
              ) : (
                <>
                  <SensorDetails sensors={data.sensorDetails} />
                  <p className={styles.thinqHint}>ThinQ 진단하기</p>
                </>
              )}
            </div>
          )}
        </section>
        <p className={styles.lastReceived}>마지막 수신 {data.lastReceivedAt}</p>

        {!disconnected && (
          <div className={styles.settingsRows}>
            <Link className={styles.detailRow} to={ROUTES.MY_WALK}>
              <span>내 걸음 다시 만들기</span>
              <Chevron />
            </Link>
            {/* Figma "S-01a 기기 상태 · 가족과 나누기 추가안" — S-10a로 이동 */}
            <Link className={styles.detailRow} to={ROUTES.FAMILY}>
              <span>가족과 나누기</span>
              <Chevron />
            </Link>
            <DetailRow onClick={() => setDeleteOpen(true)}>
              {recordsCleared ? '내 기록 삭제 완료' : '내 기록 지우기'}
            </DetailRow>
          </div>
        )}

        {!disconnected && (
          <p className={styles.disclaimer}>
            이 제품은 의료기기가 아니며, 평소 걸음과 달라진 점을 알려드립니다.
          </p>
        )}
      </main>
      <ModalDialog
        open={deleteOpen}
        title="내 기록을 모두 지울까요?"
        description={'기록과 평소 걸음 기준이\n모두 지워지고 되돌릴 수 없어요'}
        confirmLabel="지우기"
        onConfirm={() => {
          clearWalkRecords();
          setRecordsCleared(true);
          setDeleteOpen(false);
        }}
        onCancel={() => setDeleteOpen(false)}
      />
      <BottomActions layout={disconnected ? 'stack' : 'row'}>
        {disconnected ? (
          <Button onClick={() => setScreenState('S-01c-1')}>연결 하기</Button>
        ) : (
          <>
            <Button
              variant="secondary"
              className={styles.neutralButton}
              onClick={() => setScreenState('S-01c-1')}
            >
              다시 연결
            </Button>
            <Button
              variant="secondary"
              className={styles.neutralButton}
              onClick={() => setScreenState('S-01c-2')}
            >
              연결 끊기
            </Button>
          </>
        )}
      </BottomActions>
    </>
  );

  return disconnected ? (
    <div className={styles.plainPage}>{screen}</div>
  ) : (
    <HeroGradient variant="morning-light">{screen}</HeroGradient>
  );
}

function ConnectionRow({ side, status, connected = false }) {
  const label = side === 'left' ? '왼발 깔창' : '오른발 깔창';
  return (
    <div className={styles.connectionRow}>
      <span
        className={`${styles.connectionIcon} ${connected ? styles.connectedIcon : ''}`}
        aria-hidden="true"
      >
        {connected ? '✓' : 'ϟ'}
      </span>
      <span className={styles.connectionText}>
        <strong>{label}</strong>
        <small>{side === 'left' ? 'INSOLE-L' : 'INSOLE-R'}</small>
      </span>
      <span className={`${styles.connectionPill} ${connected ? styles.pillGood : styles.pillWaiting}`}>
        {status}
      </span>
    </div>
  );
}

function ConnectionSetup({ data, setScreenState }) {
  return (
    <div className={styles.plainPage}>
      <main className={styles.onboarding}>
        <Ieumi motion="dance-rhythm" size={180} className={styles.ieumi} />
        <h1 className={styles.setupTitle}>깔창을 연결해 주세요</h1>
        <p className={styles.setupCopy}>
          깔창 전원을 켜고, 휴대폰 블루투스를
          <br />
          켠 다음 아래 버튼을 눌러 주세요.
        </p>
        <Card className={styles.connectionCard}>
          <ConnectionRow side="left" status={data.leftConnection} connected />
          <ConnectionRow side="right" status={data.rightConnection} />
        </Card>
        <p className={styles.browserNote}>
          iPhone Safari 등에서는 데모로 보여 드려요
        </p>
      </main>
      <BottomActions>
        <Button onClick={() => setScreenState('S-01c-2')}>양발 연결하기</Button>
        <Button variant="ghost" onClick={() => setScreenState('default')}>
          데모로 보기 · 시연용
        </Button>
      </BottomActions>
    </div>
  );
}

function DevicePage() {
  const requested = useScreenState();
  const state = DEVICE_STATES.includes(requested) ? requested : 'default';
  const [, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ status: 'loading', data: null, state: null });

  useEffect(() => {
    let active = true;
    getDeviceOverview(state)
      .then((data) => {
        if (active) setResult({ status: 'ready', data, state });
      })
      .catch((error) => {
        if (import.meta.env.DEV)
          console.warn('[S-01] 기기 정보를 받지 못했어요', error);
        if (active) setResult({ status: 'error', data: null });
      });
    return () => {
      active = false;
    };
  }, [state]);

  const setScreenState = (nextState) =>
    setSearchParams(nextState === 'default' ? {} : { state: nextState }, {
      replace: true,
    });

  if (result.status !== 'ready' || result.state !== state) return null;

  if (state === 'S-01c-1') {
    return <ConnectionSetup data={result.data} setScreenState={setScreenState} />;
  }

  return (
    <DeviceDashboard
      key={state}
      data={result.data}
      state={state}
      setScreenState={setScreenState}
    />
  );
}

export default DevicePage;
