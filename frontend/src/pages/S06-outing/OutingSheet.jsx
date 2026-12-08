import { useRef, useState } from 'react';
import BottomSheet from '../../components/BottomSheet.jsx';
import styles from './OutingViews.module.css';

const DISMISS_DISTANCE = 64;

export default function OutingSheet({ title, onClose, className, children }) {
  const start = useRef(null);
  const [offset, setOffset] = useState(null);

  function begin(event) {
    if (!event.isPrimary || event.button !== 0) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    setOffset(0);
  }

  function track(event, released) {
    if (start.current?.id !== event.pointerId) return;
    const down = event.clientY - start.current.y;
    const distance = down > Math.abs(event.clientX - start.current.x) ? down : 0;
    if (released) {
      start.current = null;
      setOffset(null);
      if (distance >= DISMISS_DISTANCE) onClose();
    } else setOffset(distance);
  }

  function cancel(event) {
    if (start.current?.id !== event.pointerId) return;
    start.current = null;
    setOffset(null);
  }

  return <div className={`${className} ${styles.draggableSheet}`} data-dragging={offset !== null}
    style={{ '--sheet-offset': `${offset ?? 0}px` }}>
    <BottomSheet open title={title} onClose={onClose}>
      <div className={styles.handleTarget} aria-hidden="true"
        onPointerDown={begin} onPointerMove={event => track(event, false)}
        onPointerUp={event => track(event, true)} onPointerCancel={cancel} onLostPointerCapture={cancel} />
      {children}
    </BottomSheet>
  </div>;
}
