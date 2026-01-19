import React, { useState, useEffect } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { VStack } from '@/components/ui/vstack';
import { ScrollView, Alert, Platform } from 'react-native';
import { authAPI } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen() {
    const { user, setUser } = useAuth();
    const [name, setName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [address, setAddress] = useState(user?.address || '');
    const [identityCard, setIdentityCard] = useState(user?.identityCard || '');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setPhone(user.phone || '');
            setAddress(user.address || '');
            setIdentityCard(user.identityCard || '');
        }
    }, [user]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const response = await authAPI.updateProfile({
                name,
                phone,
                address,
                identityCard
            });

            const updatedUser = response.data.user;
            console.log('Profile update response user:', updatedUser);
            if (updatedUser) {
                // Update local storage and context
                console.log('Saving updated user to AsyncStorage...');
                await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

                if (setUser) {
                    console.log('Updating local auth state...');
                    setUser(updatedUser);
                }

                const msg = "Profile updated successfully!";
                if (Platform.OS === 'web') window.alert(msg);
                else Alert.alert("Success", msg);
            }
        } catch (error: any) {
            console.error('Update profile error:', error);
            const msg = error.response?.data?.message || "Failed to update profile";
            if (Platform.OS === 'web') window.alert(msg);
            else Alert.alert("Error", msg);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Box className="flex-1 bg-black">
            <Box className="px-6 pt-20 pb-4 bg-background-950 border-b border-primary-900 items-center">
                <Text className="text-primary-500 font-bold text-xl uppercase tracking-widest">
                    My Profile
                </Text>
            </Box>

            <ScrollView className="p-6">
                <VStack className="space-y-6 pb-20">
                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Full Name</Text>
                        <Input size="xl" className="border-primary-800 bg-background-900 rounded-none focus:border-primary-500">
                            <InputField
                                placeholder="Enter your full name"
                                placeholderTextColor="#666"
                                className="text-white"
                                value={name}
                                onChangeText={setName}
                            />
                        </Input>
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Phone Number</Text>
                        <Input size="xl" className="border-primary-800 bg-background-900 rounded-none focus:border-primary-500">
                            <InputField
                                placeholder="e.g. 081-234-5678"
                                placeholderTextColor="#666"
                                className="text-white"
                                value={phone}
                                onChangeText={setPhone}
                                keyboardType="phone-pad"
                            />
                        </Input>
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">ID Card / Passport</Text>
                        <Input size="xl" className="border-primary-800 bg-background-900 rounded-none focus:border-primary-500">
                            <InputField
                                placeholder="Identity Card Number"
                                placeholderTextColor="#666"
                                className="text-white"
                                value={identityCard}
                                onChangeText={setIdentityCard}
                            />
                        </Input>
                    </Box>

                    <Box>
                        <Text className="text-secondary-400 mb-1 font-bold text-xs uppercase tracking-wider">Address</Text>
                        <Input size="xl" className="border-primary-800 bg-background-900 rounded-none focus:border-primary-500 min-h-[100px]">
                            <InputField
                                placeholder="Enter your delivery address"
                                placeholderTextColor="#666"
                                className="text-white"
                                value={address}
                                onChangeText={setAddress}
                                multiline
                                textAlignVertical="top"
                            />
                        </Input>
                    </Box>

                    <Button
                        size="xl"
                        className="bg-primary-500 rounded-none h-14 mt-4 active:bg-primary-600 shadow-lg shadow-primary-900"
                        onPress={handleSave}
                        isDisabled={isSaving}
                    >
                        {isSaving ? <ButtonSpinner color="$white" /> : (
                            <ButtonText className="text-white font-bold uppercase tracking-widest">
                                Save Profile
                            </ButtonText>
                        )}
                    </Button>
                </VStack>
            </ScrollView>
        </Box>
    );
}
