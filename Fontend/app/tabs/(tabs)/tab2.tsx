import React, { useEffect, useState } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText } from '@/components/ui/button';
import { ordersAPI } from '@/services/api';
import { ScrollView, FlatList, ActivityIndicator, Alert, RefreshControl, Platform, View, Text as RNText, TouchableOpacity } from 'react-native';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LogoutButton } from '@/components/LogoutButton';
import { useAuth } from '@/hooks/useAuth';

export default function MyOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const router = useRouter();
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    if (isAdmin) {
      router.replace('/admin' as any);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchOrders();
  }, []);

  // Auto-hide notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const fetchOrders = async () => {
    try {
      const response = await ordersAPI.getMyOrders();
      // Backend now returns array directly
      const ordersData = Array.isArray(response.data) ? response.data : [];
      // Ensure each order has orderItems array
      const safeOrders = ordersData.map((order: any) => ({
        ...order,
        orderItems: Array.isArray(order.orderItems) ? order.orderItems : []
      }));
      setOrders(safeOrders);
    } catch (error: any) {
      console.error('Fetch orders error:', error);
      if (error.response?.status === 401) {
        // Token expired or invalid
        if (Platform.OS === 'web') {
          window.alert("Session expired. Please log in again.");
        } else {
          Alert.alert("Session Expired", "Please log in again.");
        }
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        router.replace('/login' as any);
      } else {
        setOrders([]);
      }
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const confirmDelete = (orderId: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure you want to cancel this order?")) {
        handleDelete(orderId);
      }
    } else {
      Alert.alert(
        "Cancel Order",
        "Are you sure you want to cancel this order?",
        [
          { text: "No", style: "cancel" },
          { text: "Yes", style: "destructive", onPress: () => handleDelete(orderId) }
        ]
      );
    }
  };

  const handleDelete = async (orderId: string) => {
    try {
      setIsLoading(true);
      await ordersAPI.delete(orderId);
      // Remove via local state update for speed, or refetch
      setOrders(prev => prev.filter(o => o._id !== orderId));

      setNotification({ type: 'success', message: 'Order cancelled successfully' });
    } catch (error) {
      console.error('Delete error:', error);
      setNotification({ type: 'error', message: 'Failed to cancel order' });
    } finally {
      setIsLoading(false);
    }
  };


  if (isLoading) {
    return (
      <Box className="flex-1 bg-black justify-center items-center">
        <ActivityIndicator size="large" color="#722F37" />
      </Box>
    );
  }

  const renderOrder = ({ item }: { item: any }) => {
    // Safety checks
    const orderItems = Array.isArray(item.orderItems) ? item.orderItems : [];
    const orderId = item._id ? String(item._id).slice(-6) : 'N/A';
    const createdAt = item.createdAt ? new Date(item.createdAt).toLocaleDateString('th-TH') : 'N/A';
    const totalPrice = item.totalPrice || 0;

    return (
      <Box className="bg-background-900 border border-primary-900 p-4 mb-4 rounded-sm">
        <HStack className="justify-between items-center mb-2">
          <Text className="text-primary-500 font-bold uppercase tracking-widest text-xs">
            ORDER #{orderId}
          </Text>
          <Text className="text-secondary-400 text-xs">
            {createdAt}
          </Text>
        </HStack>

        <VStack className="space-y-2">
          {orderItems.length > 0 ? (
            orderItems.map((prod: any, idx: number) => (
              <HStack key={idx} className="justify-between">
                <Text className="text-white text-sm truncate w-[70%]" numberOfLines={1}>
                  {prod.name || 'Unknown item'} (x{prod.qty || 1})
                </Text>
                <Text className="text-secondary-100 text-sm">
                  ${((prod.price || 0) * (prod.qty || 1)).toFixed(2)}
                </Text>
              </HStack>
            ))
          ) : (
            <Text className="text-secondary-500 text-xs italic">No items in this order</Text>
          )}
        </VStack>

        <Box className="mt-4 pt-2 border-t border-primary-900/50 flex flex-row justify-between items-center">
          <Box>
            <Text className="text-typography-500 text-xs uppercase">Total Amount</Text>
            <Text className="text-primary-400 text-lg font-bold">${totalPrice.toFixed(2)}</Text>
          </Box>

          <Button
            size="xs"
            variant="outline"
            className="border-red-500/50 active:bg-red-500/10"
            onPress={() => confirmDelete(item._id)}
          >
            <ButtonText className="text-red-500 text-xs">CANCEL ORDER</ButtonText>
          </Button>
        </Box>
      </Box>
    );
  };

  return (
    <Box className="flex-1 bg-black pt-24 px-4">
      <VStack className="mb-6 w-full">
        {/* User Info & Logout Row */}
        <HStack className="justify-end items-center gap-2 mb-2">
          {user && (
            <Text className="text-secondary-400 text-[10px] uppercase tracking-widest">
              Hello, {user.name} {isAdmin && '(Admin)'}
            </Text>
          )}
          <LogoutButton variant="outline" size="xs" className="border-primary-800 scale-90" />
        </HStack>

        {/* Title Section */}
        <VStack className="items-center">
          <Text className="text-primary-500 text-2xl font-bold uppercase tracking-[0.2em] mb-1">
            My Orders
          </Text>
          <Box className="h-px w-10 bg-secondary-600 mb-4" />
        </VStack>

        {/* Notification Toast */}
        {notification && (
          <Box className={`w-full p-3 rounded-md mb-4 ${notification.type === 'success' ? 'bg-green-900/50 border border-green-500' : 'bg-red-900/50 border border-red-500'}`}>
            <Text className={`${notification.type === 'success' ? 'text-green-400' : 'text-red-400'} text-center text-xs font-bold uppercase tracking-widest`}>
              {notification.message}
            </Text>
          </Box>
        )}
      </VStack>

      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 50 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#722F37"
          />
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            <RNText style={{ color: '#9CA3AF', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 2 }}>No orders yet</RNText>
            <TouchableOpacity
              style={{ backgroundColor: '#A94A4A', paddingVertical: 10, paddingHorizontal: 20 }}
              onPress={() => router.push('/tabs/tab1')}
            >
              <RNText style={{ color: 'white', fontWeight: 'bold' }}>START SHOPPING</RNText>
            </TouchableOpacity>
          </View>
        }
      />
    </Box>
  );
}
