import React from 'react';
import { Platform, View } from 'react-native';
import { AdMobBanner } from 'expo-ads-admob';

const BANNER_TEST_ID_ANDROID = 'ca-app-pub-3940256099942544/6300978111';
const BANNER_TEST_ID_IOS = 'ca-app-pub-3940256099942544/2934735716';

export default function AdBanner() {
  const adUnitId = Platform.select({ ios: BANNER_TEST_ID_IOS, android: BANNER_TEST_ID_ANDROID }) || BANNER_TEST_ID_ANDROID;
  return (
    <View style={{ alignItems: 'center' }}>
      <AdMobBanner
        bannerSize="smartBannerPortrait"
        adUnitID={adUnitId}
        servePersonalizedAds
        onDidFailToReceiveAdWithError={() => {}}
      />
    </View>
  );
}

