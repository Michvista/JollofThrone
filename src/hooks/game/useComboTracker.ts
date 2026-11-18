import { useState, useCallback } from 'react';

export const useComboTracker = () => {
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);

  const incrementCombo = useCallback(() => {
    setCombo((prev) => {
      const next = prev + 1;
      setMaxCombo((currentMax) => Math.max(currentMax, next));
      return next;
    });
  }, []);

  const resetCombo = useCallback(() => {
    setCombo(0);
  }, []);

  return {
    combo,
    maxCombo,
    incrementCombo,
    resetCombo,
  };
};
