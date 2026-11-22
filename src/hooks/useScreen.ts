import { useWindowDimensions } from 'react-native';
import { MAX_APP_WIDTH } from '../theme';

/** Window size clamped to the game column, so layouts match on phones, tablets and desktop web. */
export const useScreen = () => {
  const { width, height } = useWindowDimensions();
  return { width: Math.min(width, MAX_APP_WIDTH), height };
};
