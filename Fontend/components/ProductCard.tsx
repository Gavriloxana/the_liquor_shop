import React from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText } from '@/components/ui/button';
import { Pressable } from 'react-native';
import { VStack } from '@/components/ui/vstack';
import { Image } from '@/components/ui/image';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';

// Define Interface
export interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    countInStock?: number;
}

interface ProductCardProps {
    item: Product;
}

const BASE_IMAGE_URL = 'http://172.29.60.204:4000';



export const ProductCard = ({ item }: ProductCardProps) => {
    const router = useRouter();
    const { isAdmin } = useAuth();

    return (
        <Box className="flex-1 m-2 bg-background-950 border border-primary-900/30 rounded-none shadow-lg overflow-hidden relative">
            {/* Clickable Overlay */}
            <Pressable
                className="absolute w-full h-full z-10"
                onPress={() => router.push(`/product/${item._id}` as any)}
            />

            <Box className="w-full h-48 bg-black items-center justify-center relative border-b border-primary-900/20">
                {/* Placeholder or Real Image */}
                {item.imageUrl ? (
                    <Image
                        source={{
                            uri: item.imageUrl.trim().startsWith('http')
                                ? item.imageUrl.trim()
                                : `${BASE_IMAGE_URL}${item.imageUrl.trim().startsWith('/') ? '' : '/'}${item.imageUrl.trim()}`
                        }}
                        size="none"
                        className="w-full h-full"
                        style={{ width: '100%', height: '100%' }}
                        alt={item.name}
                    />
                ) : (
                    <Text className="text-secondary-500 italic text-xs uppercase tracking-widest">No Image</Text>
                )}

                {/* Badge */}
                <Box className="absolute top-2 right-2 bg-primary-600 px-2 py-0.5 z-20">
                    <Text className="text-white text-[8px] font-bold uppercase tracking-[0.2em]">
                        Exclusive
                    </Text>
                </Box>
            </Box>

            <VStack className="p-4 space-y-1">
                <Text className="text-primary-100 text-lg font-bold truncate" numberOfLines={1}>
                    {item.name}
                </Text>
                <Text className="text-red-500 font-bold text-md">
                    ${item.price.toLocaleString()}
                </Text>

                {/* Admin Actions */}
                {isAdmin && (
                    <Box className="mt-2 z-30 relative">
                        <Button
                            size="xs"
                            variant="solid"
                            action="secondary"
                            className="w-full bg-primary-900/50 border border-primary-800 rounded-none"
                            onPress={(e) => {
                                e.stopPropagation();
                                router.push(`/admin/edit-product/${item._id}` as any);
                            }}
                        >
                            <ButtonText className="text-primary-100 text-[10px] uppercase tracking-widest">Edit Product</ButtonText>
                        </Button>
                    </Box>
                )}

                {/* View Details Label */}
                {!isAdmin && (
                    <Box className="pt-2 mt-2 border-t border-primary-900/20">
                        <Text className="text-center text-[10px] text-secondary-500 uppercase tracking-[0.3em]">
                            View Collection
                        </Text>
                    </Box>
                )}
            </VStack>
        </Box>
    );
};
