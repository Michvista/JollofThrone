import { Linking, Platform, Share } from 'react-native';
import { PUBLIC_URL } from '../config';

export const gameUrl = () =>
  Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : PUBLIC_URL;

/**
 * Share a message: native share sheet on phones (including mobile web via
 * navigator.share), WhatsApp as the web fallback.
 */
export const shareText = async (message: string) => {
  const url = gameUrl();
  const full = url ? `${message}\n${url}` : message;
  try {
    if (Platform.OS === 'web') {
      const nav: any = typeof navigator !== 'undefined' ? navigator : null;
      if (nav?.share) {
        await nav.share({ title: 'Jollof Throne', text: message, url: url || undefined });
        return;
      }
      await Linking.openURL(`https://wa.me/?text=${encodeURIComponent(full)}`);
      return;
    }
    await Share.share({ message: full });
  } catch {
    // user cancelled the share sheet
  }
};
