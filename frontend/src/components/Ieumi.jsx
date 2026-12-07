import { useState } from 'react';
import {
  PLAY_ONCE_MOTIONS,
  POSTER_BY_MOTION,
  VIDEO_BY_MOTION,
} from './ieumiMotions.js';
import styles from './Ieumi.module.css';

// 투명 배경 WebM을 제대로 못 그리는 브라우저(Safari 계열)에서는 처음부터 정지 그림을 보여줍니다.
function canPlayAlphaWebm() {
  if (typeof document === 'undefined') return false;
  const probe = document.createElement('video');
  if (!probe.canPlayType('video/webm; codecs="vp9"')) return false;
  const ua = navigator.userAgent;
  const isSafari =
    /Safari\//.test(ua) &&
    !/(Chrome|Chromium|CriOS|Edg|OPR|Android)\//.test(ua);
  return !isSafari;
}
const SUPPORTS_ALPHA_WEBM = canPlayAlphaWebm();

// motion: 모션 이름 (IEUMI_MOTIONS 중 하나)
// loop: 반복 재생 (기본 true, appear만 기본 false) / size: 가로·세로 크기 px (기본 140)
// 자동 재생·소리 없음·인라인 재생. 영상이 안 되면 첫 프레임 그림이 멈춘 채로 보입니다.
function Ieumi({ motion, loop, size = 140, className }) {
  const shouldLoop = loop ?? !PLAY_ONCE_MOTIONS.includes(motion);
  const [videoFailed, setVideoFailed] = useState(false);
  const src = VIDEO_BY_MOTION[motion];
  const poster = POSTER_BY_MOTION[motion];
  const box = { width: size, height: size };
  const classes = className ? `${styles.ieumi} ${className}` : styles.ieumi;

  if (!src) {
    if (import.meta.env.DEV)
      console.warn(`[Ieumi] 없는 motion 이름: "${motion}"`);
    return <span className={classes} style={box} aria-hidden="true" />;
  }

  if (!SUPPORTS_ALPHA_WEBM || videoFailed) {
    return (
      <img
        className={classes}
        style={box}
        src={poster}
        alt=""
        aria-hidden="true"
      />
    );
  }

  return (
    <video
      key={motion}
      className={classes}
      style={box}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop={shouldLoop}
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-hidden="true"
      onError={() => setVideoFailed(true)}
    />
  );
}

export default Ieumi;
