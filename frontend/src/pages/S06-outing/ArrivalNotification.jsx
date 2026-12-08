import { useEffect, useRef, useState } from 'react';
import Button from '../../components/Button.jsx';
import styles from './OutingDefault.module.css';

const TAP_SLOP = 8;
const DISMISS_DISTANCE = 48;

export default function ArrivalNotification({ notification, action, onOpen, onDismiss }) {
  const start = useRef(null);
  const dragged = useRef(false);
  const [pressed, setPressed] = useState(false);
  const [offset, setOffset] = useState(null);
  const dismissOnTouchEnd = useRef(false);
  const banner = useRef(null);

  useEffect(() => {
    const element = banner.current;
    // 배너의 스와이프는 페이지 스크롤이나 합성 클릭으로 처리하지 않습니다.
    const handleStart = event => { if (event.touches.length === 1) event.preventDefault(); };
    element.addEventListener('touchstart', handleStart, { passive: false });
    return () => element.removeEventListener('touchstart', handleStart);
  }, []);

  function begin(event) {
    if (!event.isPrimary || event.button !== 0) return;
    setPressed(true);
    start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    dragged.current = false;
    dismissOnTouchEnd.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function track(event, released) {
    if (event.pointerId !== start.current?.id) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    const verticalOffset = Math.abs(dy) > Math.abs(dx) ? dy : 0;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > TAP_SLOP) dragged.current = true;

    if (released) {
      setPressed(false);
      start.current = null;
      setOffset(null);
      if (verticalOffset <= -DISMISS_DISTANCE) {
        if (event.pointerType === 'touch') dismissOnTouchEnd.current = true;
        else onDismiss();
      }
    } else if (dragged.current) {
      setOffset({ translate: `0px ${verticalOffset}px` });
    }
  }

  function cancel(event) {
    if (event.pointerId !== start.current?.id) return;
    setPressed(false);
    start.current = null;
    dragged.current = true;
    setOffset(null);
  }

  function finishTouch(event) {
    if (event.touches.length) return;
    // 터치가 끝날 때까지 배너를 유지해야 다음 버튼의 첫 탭이 클릭으로 전달됩니다.
    event.preventDefault();
    if (dismissOnTouchEnd.current) onDismiss();
    else if (!dragged.current) onOpen();
  }
  return (
    <aside ref={banner} className={styles.notification} role="status" data-pressed={pressed} style={offset}>
      <span className={styles.logo} aria-hidden="true">LG</span>
      <div>
        <b>LG ThinQ</b><small className={styles.now}>{notification.time === '방금 전' ? '지금' : notification.time}</small>
        <h2>{notification.title}</h2>
        <p>{notification.message}</p>
        <small>{action}</small>
      </div>
      <Button
        className={styles.bannerAction}
        variant="ghost"
        aria-label={action}
        onPointerDown={begin}
        onPointerMove={event => track(event, false)}
        onPointerUp={event => track(event, true)}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onTouchEnd={finishTouch}
        onClick={event => { if (event.detail === 0 || !dragged.current) onOpen(); }}
        onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); onDismiss(); } }}
      />
    </aside>
  );
}
