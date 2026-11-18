import { TextStyle } from 'react-native';

export const TYPOGRAPHY: Record<string, TextStyle> = {
  titleLarge: {
    fontFamily: 'PlayfairDisplay_800ExtraBold',
    fontSize: 36,
    letterSpacing: -0.5,
    lineHeight: 44,
  },
  titleMedium: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    letterSpacing: -0.3,
    lineHeight: 32,
  },
  dishName: {
    fontFamily: 'PlayfairDisplay_700Bold_Italic',
    fontSize: 20,
    fontStyle: 'italic',
    lineHeight: 26,
  },
  dishNameSmall: {
    fontFamily: 'PlayfairDisplay_700Bold_Italic',
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  score: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    fontVariant: ['tabular-nums'],
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
  },
  bodyStrong: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    lineHeight: 22,
  },
  label: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 14,
  },
  labelUpper: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  button: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
};
