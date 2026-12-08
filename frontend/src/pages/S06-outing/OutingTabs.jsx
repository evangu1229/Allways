import { Link } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import { Art, OutingNav, PageTitle } from './OutingControls.jsx';
import styles from './OutingViews.module.css';

function MenuRows({ rows, flow }) {
  return <Card className={styles.list}>
    {rows.map(([label, screen]) => <Button key={label} variant="ghost"
      data-pending={!screen} onClick={() => flow.open(screen ?? 'unavailable')}>
      {label}<small>{screen ? '›' : '준비 중'}</small>
    </Button>)}
  </Card>;
}

function Devices({ outing, flow }) {
  const devices = [{ name: outing.insoleName, image: 'insole.svg', status: '연결됨', insole: true }, ...flow.devices];
  return <>
    <Card className={styles.houseBar}><b>우리집</b><small>전체 {devices.length}대</small></Card>
    <h2 className={styles.sectionTitle}>연결된 제품</h2>
    <div className={styles.devices}>
      {devices.map(device => {
        const isAc = !!device.afterArrival;
        const target = device.insole ? 'walk-preview' : isAc ? flow.ac : 'unavailable';
        return <Button variant="ghost" key={device.name} data-pending={target === 'unavailable'} onClick={() => flow.open(target)}>
          <Art file={device.image} width={66} height={62} />
          <span><b>{isAc ? '거실 ' : ''}{device.name}</b><small>{device.status}</small></span>
          <small>{target === 'unavailable' ? '준비 중' : '›'}</small>
        </Button>;
      })}
    </div>
    <Button variant="neutral" className={styles.add} disabled>＋ 제품 추가 · 준비 중</Button>
  </>;
}

function Care({ outing, flow }) {
  return <>
    <h2 className={styles.subheading}>우리집 제품 케어</h2>
    <Button variant="ghost" className={styles.careIntro} onClick={() => flow.open('unavailable')}>
      <b>제품 관리</b><small>진단 및 관리 기능은 준비 중이에요.</small><small>스마트 진단 · 제품 케어</small>
    </Button>
    <h2 className={styles.groupTitle}>{outing.insoleName}</h2>
    <Card className={styles.careReport}>
      <Link to={ROUTES.SUMMARY}><strong>오늘의 활동</strong>
        <div className={styles.numbers}><b>{outing.steps.toLocaleString('ko-KR')} <small>걸음</small></b>
          <b>{outing.walkMinutes}<small> 분</small></b></div></Link>
      <Link to={ROUTES.CHANGE}><b>{outing.care.gaitChange}</b><small>오늘의 보행 변화를 확인해 보세요.</small></Link>
      <Link className={styles.reportLink} to={ROUTES.SUMMARY}>활동 리포트 보기 ›</Link>
    </Card>
    <h2 className={styles.groupTitle}>제품 관리 서비스</h2>
    <MenuRows rows={[[ '에너지 사용량' ],[ '가전 관리 리포트' ],[ '출장 서비스 예약' ]]} flow={flow} />
  </>;
}

function Menu({ flow }) {
  return <>
    <Card className={styles.house}><h2>우리집</h2><small>LG ThinQ</small></Card>
    <h2 className={styles.groupTitle}>제품 사용과 관리</h2>
    <MenuRows rows={[[ '스마트 루틴', flow.routines ],[ '스마트 진단' ],[ '제품 정보와 보증' ],[ '제품 사용설명서' ]]} flow={flow} />
    <h2 className={styles.groupTitle}>제품 및 앱 활용</h2>
    <Card className={styles.list}>
      <Button variant="ghost" onClick={() => flow.open('unavailable')}>LG Allways<small>›</small></Button>
      {['알림 설정', '고객지원'].map(label =>
        <Button key={label} variant="ghost" data-pending onClick={() => flow.open('unavailable')}>{label}<small>준비 중</small></Button>)}
    </Card>
    <p className={styles.menuNote}>일부 기능은 이번 시연에서 제공되지 않아요.</p>
  </>;
}

const titles = { devices: '디바이스', care: '케어', menu: '메뉴' };
export default function OutingTabs({ screen, outing, flow }) {
  return <main className={styles.page}>
    <PageTitle>{titles[screen]}</PageTitle>
    {screen === 'devices' && <Devices outing={outing} flow={flow} />}
    {screen === 'care' && <Care outing={outing} flow={flow} />}
    {screen === 'menu' && <Menu flow={flow} />}
    <OutingNav active={screen} flow={flow} />
  </main>;
}
