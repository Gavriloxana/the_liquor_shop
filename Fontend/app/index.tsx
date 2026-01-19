import React from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText } from '@/components/ui/button';
import { useRouter } from 'expo-router';
import { ImageBackground } from 'react-native';

import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';

export default function Home() {
  const router = useRouter();
  const { isAdmin, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated && isAdmin) {
      router.replace('/admin' as any);
    }
  }, [isAdmin, isAuthenticated, isLoading]);

  if (isLoading) return null;

  return (
    <Box className="flex-1 bg-black justify-center items-center">
      <Box className="flex-1 w-full justify-center items-center px-4">
        {/* Main Content Area */}
        <Box className="items-center space-y-6">
          <Text className="text-primary-500 font-bold text-5xl tracking-widest uppercase text-center">
            WINE & SPIRITS
          </Text>
          <Text className="text-typography-200 text-lg font-light tracking-widest text-center mt-4">
            EXPERIENCE THE FINEST LUXURY
          </Text>

          <Box className="h-0.5 w-24 bg-primary-500 my-8 opacity-80" />

          <Button
            size="xl"
            className="bg-primary-500 px-10 py-4 rounded-none border border-primary-400 active:bg-primary-700"
            onPress={() => {
              // Navigate to the main app/products
              // Assuming /tabs/tab1 is where the list is, or similar
              // Navigate to Login first
              router.push('/login' as any);
            }}
          >
            <ButtonText className="text-typography-50 text-xl tracking-widest font-semibold uppercase">
              ENTER COLLECTION
            </ButtonText>
          </Button>
        </Box>
      </Box>

      {/* Footer / Decorative */}
      <Box className="absolute bottom-10">
        <Text className="text-typography-600 text-xs tracking-[0.3em]">
          EST. 2024
        </Text>
      </Box>
    </Box>
  );
}
