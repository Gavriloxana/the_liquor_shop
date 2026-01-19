import React, { useEffect, useState } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { Image, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { productsAPI, ordersAPI } from '@/services/api';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { LogoutButton } from '@/components/LogoutButton';
import { useAuth } from '@/hooks/useAuth';

export default function ProductDetail() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [product, setProduct] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isOrdering, setIsOrdering] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const { user, isAdmin, isCustomer } = useAuth();

    // Assuming backend returns relative paths
    const BASE_IMAGE_URL = 'http://172.29.60.204:4000';

    useEffect(() => {
        if (id) {
            fetchProduct();
        }
    }, [id]);

    const fetchProduct = async () => {
        try {
            const response = await productsAPI.getOne(id as string);
            setProduct(response.data);
        } catch (error: any) {
            console.error('Fetch product error:', error);
            // Error will be handled by the !product check below
        } finally {
            setIsLoading(false);
        }
    };

    const handleBuyNow = async () => {
        setIsOrdering(true);
        try {
            // Simple order creation with selected quantity
            await ordersAPI.create({
                orderItems: [
                    {
                        product: product._id,
                        qty: quantity
                    }
                ]
            });

            Alert.alert("Success", "Product ordered successfully!");
            router.replace('/tabs/tab2'); // Go to My Orders
        } catch (error: any) {
            console.error("Order failed", error);
            const errorMsg = error.response?.data?.message || "Order failed";
            Alert.alert("Error", errorMsg);
        } finally {
            setIsOrdering(false);
        }
    };

    const handleDelete = async () => {
        if (Platform.OS === 'web') {
            if (window.confirm("Are you sure you want to delete this product?")) {
                performDelete();
            }
        } else {
            Alert.alert(
                "Delete Product",
                "Are you sure you want to delete this product? This action cannot be undone.",
                [
                    { text: "Cancel", style: "cancel" },
                    { text: "Delete", style: "destructive", onPress: performDelete }
                ]
            );
        }
    };

    const performDelete = async () => {
        setIsLoading(true);
        try {
            await productsAPI.delete(product._id);
            if (Platform.OS === 'web') window.alert("Product deleted");
            else Alert.alert("Success", "Product deleted");
            router.replace('/tabs/tab1');
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to delete product");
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

    if (!product) {
        return (
            <Box className="flex-1 bg-black justify-center items-center px-6">
                <Text className="text-white text-xl mb-4 text-center">Product Not Found</Text>
                <Text className="text-secondary-500 text-sm mb-6 text-center">
                    The item you are looking for doesn't exist or has been removed.
                </Text>
                <Button
                    className="bg-primary-500 rounded-none"
                    onPress={() => router.back()}
                >
                    <ButtonText>Go Back</ButtonText>
                </Button>
            </Box>
        );
    }

    return (
        <Box className="flex-1 bg-black">
            <ScrollView>
                {/* Image Section */}
                <Box className="w-full h-[400px] bg-background-950 relative items-center justify-center border-b border-primary-900/30">
                    {product.imageUrl ? (
                        <Image
                            source={{
                                uri: product.imageUrl.trim().startsWith('http')
                                    ? product.imageUrl.trim()
                                    : `${BASE_IMAGE_URL}${product.imageUrl.trim().startsWith('/') ? '' : '/'}${product.imageUrl.trim()}`
                            }}
                            style={{ width: '100%', height: '100%', minHeight: 300 }}
                            resizeMode="contain"
                        />
                    ) : (
                        <Text className="text-secondary-400 italic text-lg uppercase tracking-widest">No Image Available</Text>
                    )}
                    <Button
                        variant="link"
                        size="sm"
                        onPress={() => router.back()}
                        className="p-0"
                    >
                        <Text className="text-red-500 font-bold text-lg">← Back</Text>
                    </Button>

                    {/* Logout Button - Top Right */}
                    <Box className="absolute top-4 right-4">
                        <LogoutButton variant="outline" size="xs" className="border-primary-800 bg-black/50" showText={false} />
                    </Box>
                </Box>

                {/* Details */}
                <VStack className="p-6 space-y-6">
                    <Box>
                        <Text className="text-primary-500 text-sm font-bold uppercase tracking-[0.2em] mb-2">
                            {product.category || 'Collection'}
                        </Text>
                        <Text className="text-white text-3xl font-serif mb-2 font-bold">
                            {product.name}
                        </Text>
                        <Text className="text-red-500 text-3xl font-bold">
                            ${product.price ? product.price.toLocaleString() : 'N/A'}
                        </Text>
                    </Box>

                    <Box className="h-px w-full bg-primary-950" />

                    <Text className="text-secondary-300 leading-relaxed text-base">
                        {product.description || "No description available for this exclusive item."}
                    </Text>

                    <Box className="h-4" />

                    {/* Stock & Quantity Section */}
                    {isCustomer && (
                        <VStack className="space-y-4">
                            {/* Stock Display */}
                            <HStack className="items-center space-x-2">
                                <Text className="text-secondary-400 text-xs uppercase tracking-widest">Status:</Text>
                                {(product.countInStock || product.stock || 0) > 0 ? (
                                    <Text className="text-green-500 font-bold text-sm">
                                        In Stock ({product.countInStock || product.stock})
                                    </Text>
                                ) : (
                                    <Text className="text-red-500 font-bold text-sm">
                                        Out of Stock
                                    </Text>
                                )}
                            </HStack>

                            {/* Quantity Selector */}
                            {(product.countInStock || product.stock || 0) > 0 && (
                                <HStack className="items-center space-x-4 bg-background-950 p-2 border border-primary-900/30 self-start">
                                    <Button
                                        size="xs"
                                        variant="link"
                                        onPress={() => setQuantity(prev => Math.max(1, prev - 1))}
                                        isDisabled={quantity <= 1}
                                    >
                                        <Text className="text-primary-500 text-xl font-bold">-</Text>
                                    </Button>
                                    <Box className="w-10 items-center">
                                        <Text className="text-white font-bold">{quantity}</Text>
                                    </Box>
                                    <Button
                                        size="xs"
                                        variant="link"
                                        onPress={() => setQuantity(prev => Math.min(product.countInStock || product.stock || 0, prev + 1))}
                                        isDisabled={quantity >= (product.countInStock || product.stock || 0)}
                                    >
                                        <Text className="text-primary-500 text-xl font-bold">+</Text>
                                    </Button>
                                </HStack>
                            )}

                            {/* Total Price Display */}
                            <HStack className="justify-between items-center w-full mt-2 bg-background-900 p-3 border border-primary-900/30">
                                <Text className="text-secondary-400 uppercase tracking-widest text-sm">Total Price</Text>
                                <Text className="text-red-500 text-2xl font-bold font-serif">
                                    ${((product.price || 0) * quantity).toLocaleString()}
                                </Text>
                            </HStack>

                            {/* Purchase Button */}
                            <Button
                                size="xl"
                                className={`${(product.countInStock || product.stock || 0) > 0 ? 'bg-primary-500 active:bg-primary-600' : 'bg-secondary-800'} rounded-none h-14 shadow-lg shadow-primary-950`}
                                onPress={handleBuyNow}
                                isDisabled={isOrdering || (product.countInStock || product.stock || 0) <= 0}
                            >
                                {isOrdering ? <ButtonSpinner color="$white" /> : (
                                    <ButtonText className="text-white text-lg uppercase tracking-widest font-bold">
                                        {(product.countInStock || product.stock || 0) > 0 ? 'Buy Now' : 'Out of Stock'}
                                    </ButtonText>
                                )}
                            </Button>
                        </VStack>
                    )}

                    {/* Admin can see product management info */}
                    {isAdmin && (
                        <Box className="bg-background-950 border border-primary-900/50 p-4 rounded-none">
                            <Text className="text-primary-500 text-xs font-bold mb-3 uppercase tracking-[0.2em]">Admin Controls</Text>
                            <VStack className="space-y-2 mb-4">
                                <Text className="text-white text-[10px] uppercase font-bold">
                                    Product ID: <Text className="text-primary-200 font-mono text-xs">{product._id}</Text>
                                </Text>
                                <Text className="text-white text-[10px] uppercase font-bold">
                                    Stock: <Text className="text-primary-200 text-xs">{product.stock || product.countInStock || 0}</Text>
                                </Text>
                                <Text className="text-white text-[10px] uppercase font-bold">
                                    Status: <Text className={product.isActive ? 'text-green-400 font-bold text-xs' : 'text-red-400 font-bold text-xs'}>{product.isActive ? 'Active' : 'Hidden'}</Text>
                                </Text>
                            </VStack>

                            <Box className="gap-3">
                                <Button
                                    size="sm"
                                    action="secondary"
                                    className="w-full bg-transparent border border-primary-700 rounded-none"
                                    onPress={() => router.push(`/admin/edit-product/${product._id}` as any)}
                                >
                                    <ButtonText className="text-primary-500 uppercase tracking-widest text-xs">Edit Product Info</ButtonText>
                                </Button>

                                <Button
                                    size="sm"
                                    action="negative"
                                    className="w-full bg-transparent border border-red-900 rounded-none"
                                    onPress={handleDelete}
                                >
                                    <ButtonText className="text-red-500 font-bold uppercase tracking-widest text-xs">Delete Item</ButtonText>
                                </Button>
                            </Box>
                        </Box>
                    )}
                </VStack>
            </ScrollView>
        </Box>
    );
}
