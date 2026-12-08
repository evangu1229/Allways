import { useEffect, useState } from 'react';
import { getOuting } from '../../api/outing.js';
import OutingDefault from './OutingDefault.jsx';

export default function OutingPage() {
  const [outing, setOuting] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    getOuting().then(data => { if (active) setOuting(data); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  if (failed) return <p role="alert">외출 정보를 불러오지 못했어요.</p>;
  return outing ? <OutingDefault outing={outing} /> : <main aria-busy="true" />;
}
