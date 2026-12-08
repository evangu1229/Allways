import { useEffect, useRef } from 'react';
import Button from '../../components/Button.jsx';
import styles from './OutingDefault.module.css';

export default function DemoRestartButton({ onRestart }) {
  const hold = useRef(null);

  function cancel() {
    if (!hold.current) return;
    window.clearTimeout(hold.current.timer);
    hold.current = null;
  }

  useEffect(() => {
    window.addEventListener('blur', cancel);
    document.addEventListener('visibilitychange', cancel);
    return () => {
      cancel();
      window.removeEventListener('blur', cancel);
      document.removeEventListener('visibilitychange', cancel);
    };
  }, []);

  function begin(event) {
    if (!event.isPrimary || event.button !== 0) return;
    cancel();
    event.currentTarget.setPointerCapture(event.pointerId);
    const timer = window.setTimeout(() => {
      hold.current = null;
      onRestart();
    }, 1500);
    hold.current = { x: event.clientX, y: event.clientY, id: event.pointerId, timer };
  }

  function move(event) {
    const origin = hold.current;
    if (origin?.id === event.pointerId &&
        Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 8) cancel();
  }

  return <Button className={styles.demoRestart} variant="ghost" aria-label="시연 처음부터"
    onPointerDown={begin} onPointerMove={move} onPointerUp={cancel}
    onPointerCancel={cancel} onLostPointerCapture={cancel}
    onContextMenu={event => event.preventDefault()}
    onClick={event => { if (event.detail === 0) onRestart(); }} />;
}
