import styles from './Card.module.css';

// 카드 (S-03 "자세한 걸음 기록" 카드 기준): 흰 바탕, 모서리 24, 안쪽 여백 16.
// 안의 내용은 세로로 8 간격을 두고 쌓입니다.
// as: 감쌀 태그 (기본 'section'). className으로 화면에서 간격 등을 더할 수 있습니다.
function Card({ as: Tag = 'section', className, children, ...rest }) {
  return (
    <Tag
      className={className ? `${styles.card} ${className}` : styles.card}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default Card;
