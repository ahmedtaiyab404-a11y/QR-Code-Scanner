import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'react-native';
import HomeScreen from './screens/HomeScreen';
import ScanScreen from './screens/ScanScreen';
import GenerateScreen from './screens/GenerateScreen';
import HistoryScreen from './screens/HistoryScreen';
import { ThemeProvider } from './context/ThemeContext';

export type RootStackParamList = {
  Home: undefined;
  Scan: undefined;
  Generate: undefined;
  History: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const systemScheme = useColorScheme();

  return (
    <ThemeProvider>
      <NavigationContainer theme={systemScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack.Navigator>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'QR & Barcode' }} />
          <Stack.Screen name="Scan" component={ScanScreen} options={{ title: 'Scan' }} />
          <Stack.Screen name="Generate" component={GenerateScreen} options={{ title: 'Generate' }} />
          <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'History' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}

