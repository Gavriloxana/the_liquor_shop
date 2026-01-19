import React, { useEffect, useState } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { ScrollView, TextInput, Alert, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { productsAPI } from '@/services/api';
import { VStack } from '@/components/ui/vstack';
import { useAuth } from '@/hooks/useAuth';

export default function EditProduct() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { isAdmin } = useAuth();

    // Form State
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [category, setCategory] = useState('');
    const [stock, setStock] = useState('');

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (id) {
            fetchProduct();
        }
    }, [id]);

    const fetchProduct = async () => {
        try {
            const response = await productsAPI.getOne(id as string);
            const p = response.data;
            console.log('Fetched Product for Edit:', p);

            setName(p.name || '');
            setPrice(p.price?.toString() || '0');
            setDescription(p.description || '');
            setImageUrl(p.imageUrl || '');
            setCategory(p.category || '');
            // Handle both stock naming conventions
            const stockVal = p.countInStock !== undefined ? p.countInStock : (p.stock || 0);
            setStock(stockVal.toString());
        } catch (error) {
            console.error('Fetch error:', error);
            if (Platform.OS === 'web') window.alert("Failed to load product");
            else Alert.alert("Error", "Failed to load product");
            router.back();
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdate = async () => {
        setIsSaving(true);
        try {
            // Normalize category for backend enum
            const normalizedCategory = category.toLowerCase().trim();

            await productsAPI.update(id as string, {
                name: name.trim(),
                price: Number(price),
                description: description.trim(),
                imageUrl: imageUrl.trim(),
                category: normalizedCategory,
                countInStock: Number(stock),
                stock: Number(stock), // Send both for compatibility
            });

            if (Platform.OS === 'web') {
                window.alert("Product updated successfully!");
            } else {
                Alert.alert("Success", "Product updated successfully!");
            }
            router.back(); // Go back to detail page
        } catch (error: any) {
            console.error('Update error:', error);
            Alert.alert("Error", "Failed to update product");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <Box className="flex-1 bg-black justify-center items-center">
                <ActivityIndicator size="large" color="#A94A4A" />
            </Box>
        );
    }

    if (!isAdmin) {
        return (
            <Box className="flex-1 bg-black justify-center items-center">
                <Text className="text-primary-500 font-bold uppercase tracking-widest">Not Authorized</Text>
            </Box>
        );
    }

    return (
        <Box className="flex-1 bg-black">
            {/* Header */}
            <Box className="px-6 pt-20 pb-4 bg-background-950 border-b border-primary-900 flex-row items-center justify-between">
                <Button
                    variant="link"
                    size="sm"
                    onPress={() => router.back()}
                    className="p-0"
                >
                    <Text className="text-red-500 font-bold text-lg">← Back</Text>
                </Button>
                <Text className="text-primary-500 font-bold text-xl uppercase tracking-widest flex-1 text-center" numberOfLines={1}>
                    {name ? `Edit: ${name}` : 'Edit Product'}
                </Text>
                <Box className="w-10" /> {/* Spacer */}
            </Box>

            <ScrollView className="p-6">
                <VStack className="space-y-4 pb-10">
                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Product Name</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333' }}
                            value={name}
                            onChangeText={setName}
                            placeholder="Enter product name"
                            placeholderTextColor="#666"
                        />
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Price ($)</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333' }}
                            value={price}
                            onChangeText={setPrice}
                            placeholder="0.00"
                            placeholderTextColor="#666"
                            keyboardType="numeric"
                        />
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Category</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333' }}
                            value={category}
                            onChangeText={setCategory}
                            placeholder="e.g. wine, whisky"
                            placeholderTextColor="#666"
                        />
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Stock Count</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333' }}
                            value={stock}
                            onChangeText={setStock}
                            placeholder="0"
                            placeholderTextColor="#666"
                            keyboardType="numeric"
                        />
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Image URL</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333' }}
                            value={imageUrl}
                            onChangeText={setImageUrl}
                            placeholder="https://..."
                            placeholderTextColor="#666"
                        />
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Description</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333', height: 100 }}
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Enter description..."
                            placeholderTextColor="#666"
                            multiline
                            textAlignVertical="top"
                        />
                    </Box>

                    <Button
                        size="xl"
                        className="bg-primary-500 rounded-none h-14 mt-4 active:bg-primary-600 shadow-lg shadow-primary-900"
                        onPress={handleUpdate}
                        isDisabled={isSaving}
                    >
                        {isSaving ? <ButtonSpinner color="$white" /> : (
                            <ButtonText className="text-white font-bold uppercase tracking-widest">
                                Save Changes
                            </ButtonText>
                        )}
                    </Button>
                </VStack>
            </ScrollView>
        </Box>
    );
}
