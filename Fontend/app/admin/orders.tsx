import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert, Platform, StyleSheet } from 'react-native';
import { useRouter, Redirect } from 'expo-router';
import { ordersAPI } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { Box } from '@/components/ui/box';

export default function ManageOrders() {
    const [orders, setOrders] = useState<any[]>([]);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const { isAdmin, isLoading: isAuthLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthLoading && isAdmin) {
            fetchOrders();
        }
    }, [isAdmin, isAuthLoading]);

    const fetchOrders = async () => {
        try {
            const response = await ordersAPI.getAllOrders();
            setOrders(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Fetch orders error:', error);
            if (Platform.OS === 'web') window.alert("Failed to load all orders");
            else Alert.alert("Error", "Failed to load all orders");
        } finally {
            setIsDataLoading(false);
        }
    };

    const handleDelete = async (orderId: string) => {
        try {
            await ordersAPI.delete(orderId);
            setOrders(prev => prev.filter(o => o._id !== orderId));
            if (Platform.OS === 'web') window.alert("Order removed");
            else Alert.alert("Success", "Order removed");
        } catch (error) {
            console.error('Delete error:', error);
            if (Platform.OS === 'web') window.alert("Failed to remove order");
            else Alert.alert("Error", "Failed to remove order");
        }
    };

    if (isAuthLoading) return null;
    if (!isAdmin) return <Redirect href="/tabs/tab1" />;

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.label}>Order ID</Text>
                    <Text style={styles.value}>#{item._id?.slice(-8)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.label}>Date</Text>
                    <Text style={styles.dateText}>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A'}</Text>
                </View>
            </View>

            <View style={styles.customerBox}>
                <Text style={styles.label}>Customer</Text>
                <Text style={styles.customerName}>{item.user?.name || 'Unknown'}</Text>
                <Text style={styles.customerEmail}>{item.user?.email || 'No email'}</Text>
            </View>

            <View style={styles.cardFooter}>
                <View>
                    <Text style={styles.label}>Total Amount</Text>
                    <Text style={styles.totalPrice}>${item.totalPrice?.toFixed(2) || '0.00'}</Text>
                </View>

                <View style={styles.actions}>
                    <Text
                        style={styles.deleteLink}
                        onPress={() => {
                            if (Platform.OS === 'web') {
                                if (window.confirm("Remove this order?")) handleDelete(item._id);
                            } else {
                                Alert.alert("Remove Order", "Are you sure?", [
                                    { text: "Cancel", style: "cancel" },
                                    { text: "Remove", style: "destructive", onPress: () => handleDelete(item._id) }
                                ]);
                            }
                        }}
                    >
                        REMOVE
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.backBtn} onPress={() => router.back()}>←</Text>
                <Text style={styles.title}>System Orders</Text>
                <View style={{ width: 30 }} />
            </View>

            {isDataLoading ? (
                <View style={styles.loadingBox}>
                    <ActivityIndicator size="large" color="#A94A4A" />
                </View>
            ) : (
                <FlatList
                    data={orders}
                    renderItem={renderItem}
                    keyExtractor={(item: any) => item._id}
                    contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 16 }}
                    ListEmptyComponent={<Text style={styles.emptyText}>No orders found</Text>}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        paddingHorizontal: 16,
    },
    backBtn: {
        color: '#ff4444',
        fontSize: 24,
        fontWeight: 'bold',
    },
    title: {
        color: '#A94A4A',
        fontSize: 20,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    loadingBox: {
        marginTop: 50,
        alignItems: 'center',
    },
    card: {
        backgroundColor: '#0a0a0a',
        borderWidth: 1,
        borderColor: '#1a1a1a',
        padding: 16,
        marginBottom: 16,
        borderRadius: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    label: {
        color: '#666',
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 2,
    },
    value: {
        color: '#fff',
        fontSize: 12,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
    dateText: {
        color: '#ccc',
        fontSize: 12,
    },
    customerBox: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#111',
        paddingVertical: 12,
        marginVertical: 12,
    },
    customerName: {
        color: '#A94A4A',
        fontWeight: 'bold',
        fontSize: 14,
    },
    customerEmail: {
        color: '#444',
        fontSize: 12,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalPrice: {
        color: '#A94A4A',
        fontSize: 18,
        fontWeight: 'bold',
    },
    actions: {
        flexDirection: 'row',
    },
    deleteLink: {
        color: '#ff4444',
        fontSize: 12,
        fontWeight: 'bold',
        padding: 8,
    },
    emptyText: {
        color: '#444',
        textAlign: 'center',
        marginTop: 100,
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
});
