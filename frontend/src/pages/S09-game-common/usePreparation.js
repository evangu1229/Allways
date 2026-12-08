import { useEffect, useRef, useState } from 'react';
import { useFootInput } from '../../hooks/useFootInput.js';
import { createMeasurement, measure, getBeat } from './preparationMachine.js';
import { playBeatCue } from './beatCue.js';

export function usePreparation(step, onSuccess) {
  const [measurement, setMeasurement] = useState(() =>
    createMeasurement(step, performance.now()),
  );
  const latest = useRef(onSuccess);
  const cueCycle = useRef(-1);
  useEffect(() => {
    latest.current = onSuccess;
  });
  useEffect(() => {
    if (
      step === 3 &&
      measurement.status === 'active' &&
      getBeat(measurement.elapsed).canHit &&
      cueCycle.current !== measurement.cycle
    ) {
      cueCycle.current = measurement.cycle;
      playBeatCue();
    }
  }, [step, measurement]);
  const send = (type, side) =>
    setMeasurement((s) => measure(s, { type, side }, performance.now()));
  useFootInput({
    enabled: measurement.status === 'active',
    onPress: (side) => send('press', side),
    onRelease: (side) => send('release', side),
    onReset: () => send('reset'),
  });
  useEffect(() => {
    if (measurement.status === 'success') {
      const timer = setTimeout(() => latest.current(), 400);
      return () => clearTimeout(timer);
    }
    const timer = setInterval(
      () =>
        setMeasurement((s) => measure(s, { type: 'tick' }, performance.now())),
      25,
    );
    return () => clearInterval(timer);
  }, [measurement.status]);
  return measurement;
}
