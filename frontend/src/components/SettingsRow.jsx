import { useId } from 'react';
import Toggle from './Toggle.jsx';
import styles from './SettingsRow.module.css';

// 설정 한 줄 (Figma "Settings Row"): 제목 + 설명 + 오른쪽 토글
// title: 제목 / description: 아래 설명 (없어도 됨)
// checked, onChange(다음 값): 토글 켜짐 여부와 눌렀을 때
function SettingsRow({ title, description, checked, onChange, disabled }) {
  const id = useId();
  return (
    <div className={styles.row}>
      <div className={styles.text}>
        <span id={`${id}-title`} className={styles.title}>
          {title}
        </span>
        {description && (
          <span id={`${id}-desc`} className={styles.description}>
            {description}
          </span>
        )}
      </div>
      <Toggle
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-desc` : undefined}
      />
    </div>
  );
}

export default SettingsRow;
