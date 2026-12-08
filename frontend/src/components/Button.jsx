import styles from './Button.module.css';

// 버튼 (Figma "Button" 세트 + S-03 실제 버튼 "내 걸음 기록 보기", "맨 위로 돌아가기")
// variant: 'primary' | 'secondary' | 'ghost' | 'destructive' | 'neutral'
//   primary     주요 동작. 버건디 채움 (화면당 1개)
//   secondary   보조 동작. 흰 바탕 + 버건디 테두리
//   ghost       보조 동작. 글자만
//   destructive 되돌리기 어려운 동작. 빨간 채움
//   neutral     확인 창의 [취소]. 회색 채움 (Figma Button "Secondary" 기본 모양)
// size: 'large'(56) | 'medium'(48)
// 너비는 부모를 꽉 채웁니다. 눌림 모양은 :active로 자동 적용됩니다.
function Button({
  variant = 'primary',
  size = 'large',
  type = 'button',
  className,
  children,
  ...rest
}) {
  const classes = [styles.button, styles[variant], styles[size], className]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;
