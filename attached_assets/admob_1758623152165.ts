import AsyncStorage from '@react-native-async-storage/async-storage';
import { AdMobInterstitial } from 'expo-ads-admob';

const COUNT_KEY = 'admob:scanCount';
const THRESHOLD = 5;

// Test IDs from Google; replace with your own in production
const INTERSTITIAL_TEST_ID_ANDROID = 'ca-app-pub-3940256099942544/1033173712';
const INTERSTITIAL_TEST_ID_IOS = 'ca-app-pub-3940256099942544/4411468910';

export async function incrementScanAndMaybeShowInterstitial() {
  try {
    const raw = await AsyncStorage.getItem(COUNT_KEY);
    const count = raw ? parseInt(raw, 10) : 0;
    const next = count + 1;
    if (next >= THRESHOLD) {
      await AsyncStorage.setItem(COUNT_KEY, '0');
      try {
        // Configure test IDs automatically
        await AdMobInterstitial.setAdUnitID(Platform.select({ ios: INTERSTITIAL_TEST_ID_IOS, android: INTERSTITIAL_TEST_ID_ANDROID }) || INTERSTITIAL_TEST_ID_ANDROID);
        await AdMobInterstitial.requestAdAsync({ servePersonalizedAds: true });
        await AdMobInterstitial.showAdAsync();
      } catch {
        // ignore ad failures
      }
    } else {
      await AsyncStorage.setItem(COUNT_KEY, String(next));
    }
  } catch {
    // ignore storage failures
  }
}

