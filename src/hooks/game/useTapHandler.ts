import { useCallback } from 'react';
import { scoring } from '../../utils/game/scoring';

interface UseTapHandlerProps {
  combo: number;
  onCorrectTap: (scoreGain: number, fillGain: number) => void;
  onWrongTap: (scorePenalty: number, fillPenalty: number) => void;
  onComboIncrement: () => void;
  onComboReset: () => void;
  playCorrectSound: () => void;
  playWrongSound: () => void;
  playComboSound: () => void;
  triggerHapticSuccess: () => void;
  triggerHapticError: () => void;
  triggerHapticCombo: () => void;
}

export const useTapHandler = ({
  combo,
  onCorrectTap,
  onWrongTap,
  onComboIncrement,
  onComboReset,
  playCorrectSound,
  playWrongSound,
  playComboSound,
  triggerHapticSuccess,
  triggerHapticError,
  triggerHapticCombo,
}: UseTapHandlerProps) => {
  const handleIngredientTap = useCallback(
    (id: string, isCorrect: boolean) => {
      if (isCorrect) {
        const nextCombo = combo + 1;
        const scoreChange = scoring.calculateScoreChange(true, nextCombo);
        const fillChange = scoring.calculateFillChange(true, nextCombo);

        onComboIncrement();
        onCorrectTap(scoreChange, fillChange);

        if (nextCombo >= 3) {
          playComboSound();
          triggerHapticCombo();
        } else {
          playCorrectSound();
          triggerHapticSuccess();
        }
      } else {
        const scoreChange = scoring.calculateScoreChange(false, 0);
        const fillChange = scoring.calculateFillChange(false, 0);

        onComboReset();
        onWrongTap(scoreChange, fillChange);
        playWrongSound();
        triggerHapticError();
      }
    },
    [
      combo,
      onCorrectTap,
      onWrongTap,
      onComboIncrement,
      onComboReset,
      playCorrectSound,
      playWrongSound,
      playComboSound,
      triggerHapticSuccess,
      triggerHapticError,
      triggerHapticCombo,
    ]
  );

  return {
    handleIngredientTap,
  };
};
