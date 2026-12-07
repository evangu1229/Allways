import { Link } from 'react-router';
import { ROUTES } from '../app/routes.js';
import leftIcon from '../assets/icons/insole-indicator-left.svg?raw';
import rightIcon from '../assets/icons/insole-indicator-right.svg?raw';
import styles from './InsoleIndicator.module.css';

// 색을 tokens.css 변수로 칠하려고 그림의 색을 currentColor로 바꿉니다.
const toCurrentColor = (svg) => svg.replace(/#[0-9a-fA-F]{6}/g, 'currentColor');
const ICON = {
  left: toCurrentColor(leftIcon),
  right: toCurrentColor(rightIcon),
};

// 꺼진 발 (state별)
const OFF = {
  both: [],
  'right-off': ['right'],
  'left-off': ['left'],
  'both-off': ['left', 'right'],
};

// 상단 바 오른쪽 인솔 표시 (Figma "Insole Indicator")
// state: 'both'(양발) | 'right-off'(오른발 꺼짐) | 'left-off'(왼발 꺼짐) | 'both-off'(양발 꺼짐)
// time: 오른쪽 글자 (예: "방금 전"). 양발이 꺼지면 Figma처럼 글자를 숨깁니다.
// 누르면 S-01 기기 화면으로 이동합니다. 연결 상태를 글자로 말하지 않고 색으로만 보여줍니다. (AGENTS.md F8)
function InsoleIndicator({ state = 'both', time }) {
  const off = OFF[state] ?? [];
  const showTime = time && state !== 'both-off';

  return (
    <Link
      to={ROUTES.DEVICE}
      className={styles.indicator}
      aria-label={showTime ? `기기, ${time}` : '기기'}
    >
      {['left', 'right'].map((side) => (
        <span
          key={side}
          className={`${styles.foot} ${off.includes(side) ? styles.off : ''}`}
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: ICON[side] }}
        />
      ))}
      {showTime && (
        <span className={styles.time} aria-hidden="true">
          {time}
        </span>
      )}
    </Link>
  );
}

export default InsoleIndicator;
