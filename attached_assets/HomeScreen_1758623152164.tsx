import React from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import AdBanner from '../components/AdBanner';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { useThemeMode } from '../context/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { theme, toggle } = useThemeMode();
  const isDark = theme === 'dark';

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0b1220' : '#f7f9fc' }]}>
      <Text style={[styles.title, { color: isDark ? '#fff' : '#111' }]}>QR & Barcode</Text>

      <View style={styles.buttons}>
        <PrimaryButton title="Scan QR / Barcode" onPress={() => navigation.navigate('Scan')} style={styles.button} />
        <PrimaryButton title="Generate QR" onPress={() => navigation.navigate('Generate')} style={styles.button} />
        <PrimaryButton title="History" onPress={() => navigation.navigate('History')} style={styles.button} />
      </View>

      <View style={styles.toggleRow}>
        <Text style={{ color: isDark ? '#cbd5e1' : '#334155', marginRight: 8 }}>Dark Mode</Text>
        <Switch value={isDark} onValueChange={toggle} />
      </View>

      <View style={styles.banner}>
        <AdBanner />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 24 },
  buttons: { width: '100%', gap: 12 },
  button: { width: '100%' },
  toggleRow: { position: 'absolute', bottom: 88, flexDirection: 'row', alignItems: 'center' },
  banner: { position: 'absolute', bottom: 24, left: 0, right: 0 }
});

