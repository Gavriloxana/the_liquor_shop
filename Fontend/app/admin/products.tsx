import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert, Platform, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useRouter, Redirect } from 'expo-router';
import { productsAPI } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

export default function ManageProducts() {
    const [products, setProducts] = useState<any[]>([]);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const { isAdmin, isLoading: isAuthLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthLoading && isAdmin) {
            fetchProducts();
        }
    }, [isAdmin, isAuthLoading]);

    const fetchProducts = async () => {
        try {
            const { data } = await productsAPI.getAll();
            setProducts(Array.isArray(data) ? data : data.products || []);
        } catch (error) {
            console.error('Fetch products error:', error);
            if (Platform.OS === 'web') window.alert("Failed to load products");
            else Alert.alert("Error", "Failed to load products");
        } finally {
            setIsDataLoading(false);
        }
    };

    const handleDelete = (id: string) => {
        const performDelete = async () => {
            try {
                await productsAPI.delete(id);
                setProducts(prev => prev.filter(p => p._id !== id));
                if (Platform.OS === 'web') window.alert("Product deleted");
                else Alert.alert("Success", "Product deleted");
            } catch (error) {
                console.error('Delete error:', error);
                if (Platform.OS === 'web') window.alert("Failed to delete product");
                else Alert.alert("Error", "Failed to delete product");
            }
        };

        if (Platform.OS === 'web') {
            if (window.confirm("Delete this product?")) performDelete();
        } else {
            Alert.alert("Delete", "Are you sure?", [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: performDelete }
            ]);
        }
    };

    if (isAuthLoading) return null;
    if (!isAdmin) return <Redirect href="/tabs/tab1" />;

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardContent}>
                <View style={styles.imgContainer}>
                    <Image
                        source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }}
                        style={styles.img}
                        resizeMode="cover"
                    />
                </View>
                <View style={styles.info}>
                    <Text style={styles.prodName} numberOfLines={1}>{item.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.prodPrice}>${item.price}</Text>
                        <Text style={{ color: '#444', marginHorizontal: 4 }}>•</Text>
                        <Text style={[
                            styles.stockText,
                            (item.countInStock || item.stock) <= 5 ? styles.lowStock : null
                        ]}>
                            Stock: {item.countInStock !== undefined ? item.countInStock : (item.stock || 0)}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => router.push(`/admin/edit-product/${item._id}` as any)}
                >
                    <Text style={styles.editBtnText}>EDIT</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.delBtn}
                    onPress={() => handleDelete(item._id)}
                >
                    <Text style={styles.delBtnText}>DEL</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.backBtn} onPress={() => router.back()}>←</Text>
                <Text style={styles.title}>Products</Text>
                <View style={{ width: 30 }} />
            </View>

            <TouchableOpacity
                style={styles.addBtn}
                onPress={() => router.push('/admin/add-product')}
            >
                <Text style={styles.addBtnText}>+ NEW PRODUCT</Text>
            </TouchableOpacity>

            {isDataLoading ? (
                <View style={styles.loadingBox}>
                    <ActivityIndicator size="large" color="#A94A4A" />
                </View>
            ) : (
                <FlatList
                    data={products}
                    renderItem={renderItem}
                    keyExtractor={(item: any) => item._id}
                    contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 16 }}
                    ListEmptyComponent={<Text style={styles.emptyText}>No products found</Text>}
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
    addBtn: {
        backgroundColor: '#722F37',
        marginHorizontal: 16,
        marginBottom: 24,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    card: {
        backgroundColor: '#0a0a0a',
        borderWidth: 1,
        borderColor: '#1a1a1a',
        padding: 12,
        marginBottom: 12,
        borderRadius: 4,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    imgContainer: {
        width: 48,
        height: 48,
        backgroundColor: '#111',
        marginRight: 12,
    },
    img: {
        width: '100%',
        height: '100%',
    },
    info: {
        flex: 1,
    },
    prodName: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    prodPrice: {
        color: '#A94A4A',
        fontSize: 12,
    },
    stockText: {
        fontSize: 10,
        color: '#666',
        textTransform: 'uppercase',
    },
    lowStock: {
        color: '#ff4444',
        fontWeight: 'bold',
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    editBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: '#444',
    },
    editBtnText: {
        color: '#ccc',
        fontSize: 10,
        fontWeight: 'bold',
    },
    delBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: '#331111',
    },
    delBtnText: {
        color: '#ff4444',
        fontSize: 10,
        fontWeight: 'bold',
    },
    emptyText: {
        color: '#444',
        textAlign: 'center',
        marginTop: 100,
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
});
