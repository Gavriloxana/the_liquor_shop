import React from 'react';
import { Button, ButtonText } from '@/components/ui/button';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Platform } from 'react-native';
import { useAuth } from '@/hooks/useAuth';

interface LogoutButtonProps {
    variant?: 'outline' | 'solid' | 'link';
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
    showText?: boolean;
}

export const LogoutButton = ({
    variant = 'outline',
    size = 'xs',
    className = '',
    showText = true
}: LogoutButtonProps) => {
    const router = useRouter();
    const { logout } = useAuth();

    const handleLogout = async () => {
        // For web, use window.confirm instead of Alert.alert
        if (Platform.OS === 'web') {
            const confirmed = window.confirm("Are you sure you want to logout?");
            if (confirmed) {
                try {
                    console.log('Logging out...');
                    await logout();
                    console.log('Logout successful, redirecting...');
                    router.replace('/login' as any);
                } catch (error) {
                    console.error('Logout failed', error);
                    window.alert("Logout failed. Please try again.");
                }
            }
        } else {
            Alert.alert(
                "Logout",
                "Are you sure you want to logout?",
                [
                    {
                        text: "Cancel",
                        style: "cancel"
                    },
                    {
                        text: "Logout",
                        style: "destructive",
                        onPress: async () => {
                            try {
                                await logout();
                                router.replace('/login' as any);
                            } catch (error) {
                                console.error('Logout failed', error);
                                Alert.alert("Error", "Logout failed. Please try again.");
                            }
                        }
                    }
                ]
            );
        }
    };

    return (
        <Button
            variant={variant}
            size={size}
            className={className}
            onPress={handleLogout}
        >
            <ButtonText className={variant === 'link' ? 'text-primary-500 text-xs underline' : 'text-primary-500 text-xs'}>
                {showText ? 'Logout' : '🚪'}
            </ButtonText>
        </Button>
    );
};

