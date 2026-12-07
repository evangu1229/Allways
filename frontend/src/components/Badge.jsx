import styles from './Badge.module.css';

// 배지 (Figma "Badge")
// type: 'count'(알림 수, count 값 표시) | 'dot'(새 항목 점) | 'experimental'("실험")
// count: type이 'count'일 때 보여줄 숫자
// 'dot'은 글자가 없으므로, 의미를 읽어줘야 하면 aria-label을 함께 넘깁니다.
function Badge({ type = 'count', count, className, ...rest }) {
  const classes = [styles.badge, styles[type], className]
    .filter(Boolean)
    .join(' ');

  if (type === 'dot') {
    return (
      <span
        className={classes}
        role={rest['aria-label'] ? 'img' : undefined}
        aria-hidden={rest['aria-label'] ? undefined : true}
        {...rest}
      />
    );
  }

  return (
    <span className={classes} {...rest}>
      {type === 'experimental' ? '실험' : count}
    </span>
  );
}

export default Badge;
