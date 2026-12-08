import { useEffect, useState } from 'react';
import { getCompareDays, getOlderCompareDays } from '../../api/index.js';
import BottomSheet from '../../components/BottomSheet.jsx';
import Button from '../../components/Button.jsx';
import styles from './ChangePage.module.css';

// S-04d 비교할 날 선택 시트 (Figma "바텀시트 · 비교할 날 고르기")
// onClose: 바깥·Esc로 닫을 때 / onConfirm(date): [이 날과 비교하기]를 눌렀을 때
// S-04c에서 열 때: selectedDate = 지금 고른 날, includeToday = 목록 맨 위에 오늘 넣기,
// isAvailable(date) = 고를 수 있는 날인지 (이전 날은 이후 날보다 앞이어야 합니다)
function CompareDaySheet({
  onClose,
  onConfirm,
  selectedDate,
  includeToday = false,
  isAvailable = () => true,
}) {
  const [list, setList] = useState(null);
  const [selected, setSelected] = useState(null);
  const [hasOlder, setHasOlder] = useState(true);

  useEffect(() => {
    let ignore = false;
    getCompareDays({ includeToday }).then((data) => {
      if (ignore) return;
      setList(data);
      setSelected(selectedDate ?? data.selectedDate);
    });
    return () => {
      ignore = true;
    };
  }, [includeToday, selectedDate]);

  const loadOlder = async () => {
    const oldest = list.days[list.days.length - 1].date;
    const older = await getOlderCompareDays(oldest);
    if (older.length === 0) setHasOlder(false);
    setList({ ...list, days: [...list.days, ...older] });
  };

  return (
    <BottomSheet open onClose={onClose} title="어느 날과 비교할까요?">
      {list && (
        <>
          <p className={styles.sheetMonth}>{list.monthLabel}</p>
          <div
            className={styles.dayList}
            role="radiogroup"
            aria-label="비교할 날"
          >
            {list.days.map((day) => {
              const checked = day.date === selected;
              const selectable = day.comparable && isAvailable(day.date);
              return (
                <button
                  key={day.date}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  disabled={!selectable}
                  className={`${styles.dayOption} ${checked ? styles.dayChecked : ''}`}
                  onClick={() => setSelected(day.date)}
                >
                  <span className={styles.dayText}>
                    <span className={styles.dayLabel}>{day.label}</span>
                    <span className={styles.daySummary}>
                      {day.comparable
                        ? `${day.steps.toLocaleString('ko-KR')}걸음 · ${day.walkMinutes}분`
                        : '걸음이 모자라 비교할 수 없어요'}
                    </span>
                  </span>
                  {selectable && (
                    <span className={styles.radio} aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
          {hasOlder && (
            <Button variant="ghost" size="medium" onClick={loadOlder}>
              이전 날 더 보기
            </Button>
          )}
          <Button onClick={() => onConfirm(selected)}>이 날과 비교하기</Button>
        </>
      )}
    </BottomSheet>
  );
}

export default CompareDaySheet;
