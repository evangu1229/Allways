export default function notificationDetail(flow, notice) {
  const cooling = flow.ac === 'ac-cooling';
  let copy = [notice.title, notice.message];
  let status;
  let label;
  let target;
  if (flow.home.startsWith('arrival-')) {
    const outcomes = {
      arrived: notice.arrived, 'arrived-after-cancel': notice.arrivedCancelled,
      'arrived-after-mute': notice.arrivedMuted, 'arrived-without-action': notice.expired,
    };
    copy = outcomes[flow.offer] ?? notice.arrivedMuted;
    label = '결과 보기';
    target = flow.home;
  } else if (flow.running || flow.offer === 'approved') {
    if (flow.running) copy = cooling ? notice.running : notice.stopped;
    else {
      copy = [notice.approvedTitle, notice.approvedMessage];
      status = '예약 승인 완료';
    }
    label = '예약 보기';
    target = 'reservation';
  } else if (flow.offer === 'cancelled') copy = notice.cancelled;
  else if (flow.offer === 'muted') copy = notice.muted;
  else {
    if (cooling) copy = notice.alreadyCooling;
    else status = '승인 대기';
    label = cooling ? '상태 확인' : '제안 보기';
    target = 'suggestion';
  }
  return { title: copy[0], message: copy[1], time: flow.notificationTime, status, label, target };
}
