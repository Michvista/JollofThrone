import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Chunky, ChunkyButton } from '../kit/Chunky';
import { UiIcon } from '../art/UiIcon';
import { APK_URL } from '../../config';
import { canPromptInstall, deviceInfo, onInstallChange, promptInstall } from '../../services/installPrompt';
import { C, F, R } from '../../theme';

/**
 * "Get the app" card on the home screen (web only, hidden once installed).
 * Android: download the APK, or add to home screen in one tap where Chrome allows it.
 * iPhone: Safari cannot install APKs, so it shows the Add to Home Screen steps.
 */
export const InstallCard: React.FC = () => {
  const [info] = useState(deviceInfo);
  const [canPrompt, setCanPrompt] = useState(canPromptInstall);
  const [steps, setSteps] = useState(false);
  useEffect(() => onInstallChange(() => setCanPrompt(canPromptInstall())), []);

  if (Platform.OS !== 'web' || info.installed) return null;

  const download = () => {
    setSteps(true);
    try {
      const a = document.createElement('a');
      a.href = APK_URL;
      a.download = 'JollofThrone.apk';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      window.location.href = APK_URL;
    }
  };

  return (
    <Chunky color={C.paper} depth={5} radius={R.xl} style={{ marginTop: 18 }} innerStyle={styles.card}>
      <View style={styles.head}>
        <View style={styles.badge}>
          <UiIcon name="down" size={22} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>GET THE APP</Text>
          <Text style={styles.title}>Install Jollof Throne on your phone</Text>
        </View>
      </View>

      {info.ios ? (
        <>
          <Text style={styles.body}>On iPhone, add it to your Home Screen. It opens full screen and plays offline:</Text>
          <Text style={styles.step}>1. Tap the Share button at the bottom of Safari (the square with an arrow).</Text>
          <Text style={styles.step}>2. Scroll down and tap “Add to Home Screen”.</Text>
          <Text style={styles.step}>3. Tap “Add”. Jollof Throne is now on your Home Screen.</Text>
          <Text style={styles.note}>The APK download is for Android phones only.</Text>
        </>
      ) : (
        <>
          {APK_URL ? (
            <ChunkyButton
              label="DOWNLOAD THE APP (APK)"
              sublabel="Android · install on your phone"
              color={C.leaf}
              size="sm"
              icon={<UiIcon name="down" size={20} />}
              style={{ marginTop: 10 }}
              onPress={download}
            />
          ) : null}
          {canPrompt ? (
            <ChunkyButton
              label="ADD TO HOME SCREEN"
              sublabel="Quick install, no download"
              color={C.sky}
              size="sm"
              style={{ marginTop: 10 }}
              onPress={() => promptInstall()}
            />
          ) : null}
          {steps ? (
            <View style={styles.steps}>
              <Text style={styles.step}>1. When the download finishes, open JollofThrone.apk (from the notification or your Downloads).</Text>
              <Text style={styles.step}>2. If your phone asks, allow “Install unknown apps” for your browser.</Text>
              <Text style={styles.step}>3. Tap Install, then Open. Enjoy!</Text>
            </View>
          ) : (
            <Text style={styles.note}>Free, about 30 MB, works offline. Your phone may warn that the app isn't from the Play Store; that's expected.</Text>
          )}
        </>
      )}
    </Chunky>
  );
};

const styles = StyleSheet.create({
  card: { padding: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.palm,
    borderWidth: 2,
    borderColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: { fontFamily: F.black, fontSize: 11, color: C.muted, letterSpacing: 1 },
  title: { fontFamily: F.display, fontSize: 18, color: C.ink },
  body: { fontFamily: F.bold, fontSize: 13.5, color: C.inkSoft, marginTop: 8, marginBottom: 4 },
  steps: { marginTop: 10 },
  step: { fontFamily: F.bold, fontSize: 13, color: C.ink, marginTop: 4, lineHeight: 18 },
  note: { fontFamily: F.bold, fontSize: 12, color: C.muted, marginTop: 8, lineHeight: 17 },
});
