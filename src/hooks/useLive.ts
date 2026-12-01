import { useEffect, useState } from 'react';
import { getLive, subscribeLive, LiveSnapshot } from '../services/liveMatch';

/** React view of the Live Match session. */
export const useLive = (): LiveSnapshot => {
  const [s, setS] = useState(getLive());
  useEffect(() => {
    setS(getLive());
    return subscribeLive(setS);
  }, []);
  return s;
};
