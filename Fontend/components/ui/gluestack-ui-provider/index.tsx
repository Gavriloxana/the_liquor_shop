import React, { useEffect } from 'react';
import { config } from './config';
import { View, ViewProps, Platform, StyleSheet, ViewStyle } from 'react-native';
import { OverlayProvider } from '@gluestack-ui/core/overlay/creator';
import { ToastProvider } from '@gluestack-ui/core/toast/creator';
import { useColorScheme } from 'nativewind';

export type ModeType = 'light' | 'dark' | 'system';

export function GluestackUIProvider({
  mode = 'light',
  ...props
}: {
  mode?: ModeType;
  children?: React.ReactNode;
  style?: ViewProps['style'];
}) {
  const { colorScheme, setColorScheme } = useColorScheme();

  useEffect(() => {
    setColorScheme(mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // On web, config variables are handled by the script/style tags or NativeWind's global injection.
  // We should only pass standard RN styles to the View to avoid CSSStyleDeclaration errors.
  const combinedStyle = StyleSheet.flatten([
    { flex: 1, height: '100%', width: '100%' } as ViewStyle,
    Platform.OS !== 'web' ? (config[colorScheme!] as any) : {},
    props.style,
  ]);

  return (
    <View style={combinedStyle}>
      <OverlayProvider>
        <ToastProvider>{props.children}</ToastProvider>
      </OverlayProvider>
    </View>
  );
}
