import styles from './Toggle.module.css';

// 켜기/끄기 스위치 (Figma "Toggle")
// checked: 켜짐 여부 / onChange(다음 값): 눌렀을 때
// 글자가 없으므로 aria-label 또는 aria-labelledby로 무엇을 켜는지 알려 줍니다.
function Toggle({ checked = false, onChange, disabled, className, ...rest }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      className={className ? `${styles.toggle} ${className}` : styles.toggle}
      onClick={() => onChange?.(!checked)}
      {...rest}
    >
      <span className={styles.track}>
        <span className={styles.knob} />
      </span>
    </button>
  );
}

export default Toggle;
