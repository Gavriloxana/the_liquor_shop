import React, { useState } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { ScrollView, TextInput, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { productsAPI } from '@/services/api';
import { VStack } from '@/components/ui/vstack';
import { useAuth } from '@/hooks/useAuth';

export default function AddProduct() {
    const router = useRouter();
    const { isAdmin } = useAuth();

    // Form State
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [category, setCategory] = useState('');
    const [stock, setStock] = useState('100');

    const [isSaving, setIsSaving] = useState(false);

    const handleCreate = async () => {
        if (!name || !price || !category) {
            const errorMsg = "Name, Price, and Category are required!";
            if (Platform.OS === 'web') {
                window.alert(errorMsg);
            } else {
                Alert.alert("Required Fields", errorMsg);
            }
            return;
        }

        setIsSaving(true);
        try {
            console.log('Creating product with data:', {
                name: name.trim(),
                price: Number(price),
                description: description.trim(),
                imageUrl: imageUrl.trim(),
                category: category.trim().toLowerCase(),
                countInStock: Number(stock),
                stock: Number(stock),
            });

            await productsAPI.create({
                name: name.trim(),
                price: Number(price),
                description: description.trim(),
                imageUrl: imageUrl.trim(),
                category: category.trim().toLowerCase(),
                countInStock: Number(stock),
                stock: Number(stock), // Send both for backend compatibility
            });

            if (Platform.OS === 'web') {
                window.alert("Product created successfully!");
            } else {
                Alert.alert("Success", "Product created successfully!");
            }
            router.replace('/tabs/tab1'); // Go back to list
        } catch (error: any) {
            console.error('Create error details:', error.response?.data || error);
            const msg = error.response?.data?.message || error.message || "Failed to create product";

            if (Platform.OS === 'web') {
                window.alert(`Error: ${msg}`);
            } else {
                Alert.alert("Error Creating Product", msg);
            }
        } finally {
            setIsSaving(false);
        }
    };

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
                <Text className="text-primary-500 font-bold text-xl uppercase tracking-widest">
                    Add Product
                </Text>
                <Box className="w-10" /> {/* Spacer */}
            </Box>

            <ScrollView className="p-6">
                <VStack className="space-y-4 pb-10">
                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Product Name *</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333' }}
                            value={name}
                            onChangeText={setName}
                            placeholder="Store Item Name"
                            placeholderTextColor="#666"
                        />
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Price ($) *</Text>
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
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Category *</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333' }}
                            value={category}
                            onChangeText={setCategory}
                            placeholder="beer, wine, whisky, vodka, rum, other, man"
                            placeholderTextColor="#666"
                        />
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Stock Count</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333' }}
                            value={stock}
                            onChangeText={setStock}
                            placeholder="Total items in stock"
                            placeholderTextColor="#666"
                            keyboardType="numeric"
                        />
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Image URL (Optional)</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333' }}
                            value={imageUrl}
                            onChangeText={setImageUrl}
                            placeholder="https://example.com/image.jpg"
                            placeholderTextColor="#666"
                        />
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Description</Text>
                        <TextInput
                            style={{ backgroundColor: '#111', color: 'white', padding: 12, borderRadius: 0, borderWidth: 1, borderColor: '#333', height: 100 }}
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Write a brief description..."
                            placeholderTextColor="#666"
                            multiline
                            textAlignVertical="top"
                        />
                    </Box>

                    <Button
                        size="xl"
                        className="bg-primary-500 rounded-none h-14 mt-4 active:bg-primary-600 shadow-lg shadow-primary-900"
                        onPress={handleCreate}
                        isDisabled={isSaving}
                    >
                        {isSaving ? <ButtonSpinner color="$white" /> : (
                            <ButtonText className="text-white font-bold uppercase tracking-widest">
                                Create Product
                            </ButtonText>
                        )}
                    </Button>
                </VStack>
            </ScrollView>
        </Box>
    );
}
