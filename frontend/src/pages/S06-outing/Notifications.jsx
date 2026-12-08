import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import { Art, PageTitle } from './OutingControls.jsx';
import layout from './OutingViews.module.css';
import styles from './Notifications.module.css';


export default function Notifications({ notification, detail, flow }) {
  const visible = flow.hasNotification && (!flow.unreadOnly || flow.unread);
  const { title, message, time, status, label, target } = detail;
  const readAction = <Button variant="ghost" className={styles.markRead} disabled={!flow.unread}
    onClick={flow.markRead}>모두 읽음</Button>;
  return <main className={`${layout.page} ${styles.inbox}`}>
    <PageTitle back={flow.back} action={readAction}>알림</PageTitle>
    <div className={styles.filters} role="group" aria-label="알림 필터">
      {['전체', '읽지 않음'].map((name, index) =>
        <Button key={name} variant="ghost" aria-pressed={flow.unreadOnly === Boolean(index)}
          onClick={() => flow.setUnreadOnly(Boolean(index))}><span>{name}</span></Button>)}
    </div>
    {visible ? <>
      <h2 className={styles.today}>오늘</h2>
      <Card className={styles.notice} aria-label={flow.unread ? '읽지 않은 알림' : '읽은 알림'}>
        <div className={styles.noticeText}>
          <span className={styles.icon}><Art file="notification-bell.svg" width={22} /></span>
          {flow.unread && <span className={styles.dot} aria-hidden="true" />}
          <small>{notification.source}</small><h3>{title}</h3>
          <p>{message}</p><small>{time}</small>{status && <strong>{status}</strong>}
        </div>
        {target && <Button className={styles.action} onClick={() => flow.openNotificationAction(target)}>{label}</Button>}
      </Card>
    </> : <div className={styles.empty}>
      <span><Art file="notification-empty-bell.svg" width={44} /></span>
      <h2>{flow.unreadOnly ? '읽지 않은 알림이 없어요.' : '아직 알림이 없어요.'}</h2>
      <p>새로운 알림이 오면 알려드릴게요.</p>
    </div>}
  </main>;
}
