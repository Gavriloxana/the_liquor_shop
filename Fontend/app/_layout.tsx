import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import '@/global.css';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { useColorScheme } from '@/components/useColorScheme';
import { Slot, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Fab, FabIcon } from '@/components/ui/fab';
import { MoonIcon, SunIcon } from '@/components/ui/icon';
import { View, Text, Platform } from 'react-native';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  const [styleLoaded, setStyleLoaded] = useState(false);
  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);
  return <RootLayoutNav />;
}

import { AuthProvider } from '@/context/AuthContext';

function RootLayoutNav() {
  const pathname = usePathname();
  // Enforce dark mode for the Luxury Wine/Black theme
  const [colorMode] = useState<'light' | 'dark'>('dark');

  const isCenteredTheme = pathname.includes('admin') || pathname.includes('product');

  return (
    <GluestackUIProvider mode={colorMode}>
      <ThemeProvider value={DarkTheme}>
        <AuthProvider>
          <View style={{ flex: 1, position: 'relative' }}>
            <Slot />
            {/* Global Branding - Conditional Positioning */}
            <View
              style={{
                position: 'absolute',
                top: 20,
                left: isCenteredTheme ? 0 : 20,
                right: isCenteredTheme ? 0 : undefined,
                alignItems: isCenteredTheme ? 'center' : 'flex-start',
                paddingTop: Platform.OS === 'ios' ? 30 : 10,
                zIndex: 9999
              }}
              pointerEvents="none"
            >
              <Text style={{
                color: '#A94A4A',
                fontSize: 14,
                fontWeight: 'bold',
                letterSpacing: 2,
                textShadowColor: 'rgba(0,0,0,0.5)',
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 2,
                fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
                textTransform: 'uppercase'
              }}>
                the_liquor_shop-possawee
              </Text>
            </View>
          </View>
        </AuthProvider>
      </ThemeProvider>
    </GluestackUIProvider>
  );
}
