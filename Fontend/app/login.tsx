import React, { useState } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { VStack } from '@/components/ui/vstack';
import { useRouter } from 'expo-router';
import { authAPI } from '@/services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { ShinyText } from '@/components/ShinyText';
import { useAuth } from '@/hooks/useAuth';

export default function Login() {
    const router = useRouter();
    const { setUser } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleLogin = async () => {
        if (!email || !password) {
            setErrorMsg('กรุณาใส่อีเมลและรหัสผ่าน');
            return;
        }

        setErrorMsg('');
        setIsLoading(true);

        try {
            console.log('Attempting login with email:', email);
            const response = await authAPI.login({ email, password });
            console.log('Login response:', response);

            // Assuming response.data contains { token, user }
            const { token, user } = response.data;

            if (token) {
                await AsyncStorage.setItem('token', token);
                if (user) {
                    await AsyncStorage.setItem('user', JSON.stringify(user));
                    setUser(user);
                }

                console.log('Login successful, navigating to tabs');
                // Navigate to tabs
                router.replace('/tabs/tab1');
            } else {
                console.error('No token in response:', response);
                setErrorMsg('ไม่ได้รับโทเคนจากเซิร์ฟเวอร์');
            }

        } catch (error: any) {
            console.error('Login error details:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
                code: error.code,
                config: error.config
            });

            if (error.response) {
                // Server responded with error
                const errorMessage = error.response.data?.message || 'การเข้าสู่ระบบล้มเหลว';
                setErrorMsg(errorMessage);

                // Provide more helpful error messages
                if (error.response.status === 401) {
                    setErrorMsg('อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
                } else if (error.response.status === 400) {
                    setErrorMsg(errorMessage);
                } else {
                    setErrorMsg(`ข้อผิดพลาดจากเซิร์ฟเวอร์: ${errorMessage}`);
                }
            } else if (error.request) {
                // Request was made but no response received
                console.error('No response from server:', error.request);
                setErrorMsg('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบว่า Backend เปิดอยู่');
            } else {
                // Something else happened
                setErrorMsg(`ข้อผิดพลาดของเครือข่าย: ${error.message}`);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box className="flex-1 bg-black justify-center items-center px-6">

            <VStack space="xl" className="w-full max-w-[400px]">
                {/* Header */}
                <Box className="items-center mb-4 md:mb-8">
                    <ShinyText
                        text="VIN & SPIRIT"
                        className="font-bold text-4xl tracking-widest uppercase text-center mb-2"
                        speed={3}
                    />
                    <ShinyText
                        text="MEMBER ACCESS"
                        className="text-typography-400 text-sm tracking-[0.2em] uppercase"
                        speed={3}
                    />
                </Box>

                {/* Form */}
                <Box className="space-y-4">
                    <Box>
                        <Text className="text-typography-400 text-xs mb-2 uppercase tracking-wide">Email</Text>
                        <Input size="xl" className="border-primary-800 bg-background-900 rounded-none focus:border-primary-500">
                            <InputField
                                placeholder="Enter your email"
                                placeholderTextColor="#666"
                                className="text-white"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                            />
                        </Input>
                    </Box>

                    <Box>
                        <Text className="text-typography-400 text-xs mb-2 uppercase tracking-wide">Password</Text>
                        <Input size="xl" className="border-primary-800 bg-background-900 rounded-none focus:border-primary-500">
                            <InputField
                                placeholder="Enter your password"
                                placeholderTextColor="#666"
                                type="password"
                                className="text-white"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                autoComplete="password"
                            />
                        </Input>
                    </Box>

                    {errorMsg ? (
                        <Text className="text-red-500 text-sm italic">{errorMsg}</Text>
                    ) : null}
                </Box>

                {/* Actions */}
                <Box className="mt-4 md:mt-8 gap-4">
                    <Button
                        size="xl"
                        className="bg-primary-500 rounded-none border border-primary-400 active:bg-primary-600"
                        onPress={handleLogin}
                        isDisabled={isLoading}
                    >
                        {isLoading ? <ButtonSpinner color="$white" /> : <ButtonText className="text-typography-50 text-lg uppercase tracking-widest">Sign In</ButtonText>}
                    </Button>

                    <Button
                        variant="link"
                        className="mt-2"
                        onPress={() => {
                            router.push('/register' as any);
                        }}
                    >
                        <ButtonText className="text-typography-600 text-xs underline">Create Account</ButtonText>
                    </Button>
                </Box>

            </VStack>

        </Box>
    );
}
