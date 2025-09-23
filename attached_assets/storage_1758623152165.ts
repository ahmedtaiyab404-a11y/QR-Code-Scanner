import AsyncStorage from '@react-native-async-storage/async-storage';

export type ScanItem = {
  id: string;
  type: string;
  data: string;
  ts: number;
};

export type GeneratedItem = {
  id: string;
  text: string;
  ts: number;
};

const SCAN_KEY = 'scans:v1';
const GEN_KEY = 'generated:v1';
const MAX_ITEMS = 50;

async function saveCapped<T>(key: string, value: T) {
  const json = await AsyncStorage.getItem(key);
  const items: T[] = json ? JSON.parse(json) : [];
  const next = [value, ...items].slice(0, MAX_ITEMS);
  await AsyncStorage.setItem(key, JSON.stringify(next));
}

export async function addScan(item: ScanItem) {
  await saveCapped(SCAN_KEY, item);
}

export async function getScans(): Promise<ScanItem[]> {
  const json = await AsyncStorage.getItem(SCAN_KEY);
  return json ? JSON.parse(json) : [];
}

export async function clearScans() {
  await AsyncStorage.removeItem(SCAN_KEY);
}

export async function addGenerated(item: GeneratedItem) {
  await saveCapped(GEN_KEY, item);
}

export async function getGenerated(): Promise<GeneratedItem[]> {
  const json = await AsyncStorage.getItem(GEN_KEY);
  return json ? JSON.parse(json) : [];
}

export async function clearGenerated() {
  await AsyncStorage.removeItem(GEN_KEY);
}

