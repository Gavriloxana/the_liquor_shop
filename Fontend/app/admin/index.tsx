import React from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText } from '@/components/ui/button';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { useAuth } from '@/hooks/useAuth';
import { LogoutButton } from '@/components/LogoutButton';

export default function AdminDashboard() {
    const router = useRouter();
    const { isAdmin, user, isLoading } = useAuth();

    if (isLoading) {
        return <Box className="flex-1 bg-black" />;
    }

    if (!isAdmin) {
        return (
            <Box className="flex-1 bg-black justify-center items-center">
                <Text className="text-red-500 font-bold uppercase tracking-widest text-lg">Not Authorized</Text>
                <Button className="mt-4" onPress={() => router.replace('/tabs/tab1')}>
                    <ButtonText>Go Back</ButtonText>
                </Button>
            </Box>
        );
    }

    const AdminCard = ({ title, icon, path }: { title: string, icon: string, path: string }) => {
        return (
            <Pressable
                onPress={() => router.push(path as any)}
                className="w-full mb-4"
            >
                <Box className="p-6 border border-primary-900 bg-background-950 rounded-sm flex-row items-center justify-between">
                    <VStack>
                        <Text className="text-secondary-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Manage</Text>
                        <Text className="text-primary-500 text-xl font-bold uppercase tracking-widest">{title}</Text>
                    </VStack>
                    <Text className="text-primary-800 text-3xl">→</Text>
                </Box>
            </Pressable>
        );
    };

    return (
        <Box className="flex-1 bg-black pt-20">
            {/* Header */}
            <VStack className="px-6 mb-10 w-full">
                <HStack className="justify-end items-center mb-4">
                    <LogoutButton variant="outline" size="xs" className="border-primary-900" />
                </HStack>

                <VStack className="items-center">
                    <Text className="text-secondary-100 text-[10px] uppercase tracking-[0.4em] font-bold mb-2">Manager Mode</Text>
                    <Text className="text-primary-500 text-4xl font-bold uppercase tracking-[0.3em] mb-1">Admin Portal</Text>
                    <Box className="h-px w-20 bg-primary-800" />
                    <Text className="text-secondary-500 text-[10px] mt-2 uppercase tracking-widest">Logged in as {user?.name}</Text>
                </VStack>
            </VStack>

            <ScrollView className="px-6">
                <AdminCard title="Products" icon="box" path="/admin/products" />
                <AdminCard title="Orders" icon="shopping-cart" path="/admin/orders" />
                <AdminCard title="Users" icon="users" path="/admin/users" />

                <Box className="mt-8 border-t border-primary-900/30 pt-8 items-center">
                    <Text className="text-secondary-600 text-[10px] uppercase tracking-widest text-center px-10">
                        Use this portal to manage product inventory, view customer orders, and manage system users.
                    </Text>
                </Box>
            </ScrollView>
        </Box>
    );
}
