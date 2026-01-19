import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText } from '@/components/ui/button';
import { productsAPI } from '@/services/api';
import { FlatList, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { ProductCard, Product } from '@/components/ProductCard';
import { LogoutButton } from '@/components/LogoutButton';
import { useAuth } from '@/hooks/useAuth';

export default function ProductCollection() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    if (isAdmin) {
      router.replace('/admin' as any);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setError(null);
      const { data } = await productsAPI.getAll();
      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch (error: any) {
      console.error('Failed to fetch products', error);
      setError('Failed to fetch products. Please try again.');
      if (error.response?.status !== 401) {
        Alert.alert("Error", "Could not load products. Please check your connection.");
      }
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const renderItem = ({ item }: { item: Product }) => (
    <ProductCard item={item} />
  );

  if (isLoading) {
    return (
      <Box className="flex-1 bg-black justify-center items-center">
        <ActivityIndicator size="large" color="#722F37" />
        <Text className="text-primary-500 mt-4 text-xs tracking-[0.3em]">LOADING COLLECTION</Text>
      </Box>
    );
  }

  return (
    <Box className="flex-1 bg-black pt-24 px-2">
      <VStack className="mb-6 w-full">
        {/* User Info & Logout Row */}
        <HStack className="justify-between items-center mb-4 px-4 py-2 bg-background-950/50 border-b border-primary-900/30">
          <Box>
            {user && (
              <VStack>
                <Text className="text-secondary-400 text-[10px] uppercase tracking-widest opacity-70">
                  Authenticated As
                </Text>
                <Text className="text-primary-500 text-sm font-bold uppercase tracking-wider">
                  {user.name} {isAdmin && '• ADMIN'}
                </Text>
              </VStack>
            )}
          </Box>
          <LogoutButton variant="outline" size="sm" className="border-primary-800" />
        </HStack>

        {/* Title Section */}
        <VStack className="items-center">
          <Text className="text-primary-500 text-2xl font-bold uppercase tracking-[0.2em] mb-1">
            Product Collection
          </Text>
          <Box className="h-px w-10 bg-secondary-600" />
        </VStack>
      </VStack>

      {error && !isLoading ? (
        <Box className="items-center mt-20 px-4">
          <Text className="text-red-500 mb-4 text-center">{error}</Text>
          <Button
            className="bg-primary-500 rounded-none"
            onPress={fetchProducts}
          >
            <ButtonText>RETRY</ButtonText>
          </Button>
        </Box>
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          numColumns={2}
          contentContainerStyle={{ paddingBottom: 50 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#722F37"
            />
          }
          ListEmptyComponent={
            <Box className="items-center mt-20">
              <Text className="text-secondary-500 uppercase tracking-widest">No products found</Text>
            </Box>
          }
        />
      )}
    </Box>
  );
}
