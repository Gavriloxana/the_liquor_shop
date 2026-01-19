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

export default function Register() {
    const router = useRouter();
    const { setUser } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleRegister = async () => {
        if (!name || !email || !password) {
            setErrorMsg('กรุณากรอกข้อมูลให้ครบทุกช่อง');
            return;
        }

        setErrorMsg('');
        setIsLoading(true);

        try {
            const response = await authAPI.register({ name, email, password });

            const { token, user } = response.data;

            if (token) {
                await AsyncStorage.setItem('token', token);
                if (user) {
                    await AsyncStorage.setItem('user', JSON.stringify(user));
                    setUser(user);
                }
                // Show success message
                Alert.alert("สำเร็จ", "สร้างบัญชีสำเร็จแล้ว! ยินดีต้อนรับสู่ วินแอนด์สปิริต");
                router.replace('/tabs/tab1');
            }

        } catch (error: any) {
            console.error('Register error details:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
                code: error.code,
            });

            if (error.response) {
                const errorMessage = error.response.data?.message || 'การสมัครสมาชิก ล้มเหลว';
                setErrorMsg(errorMessage);

                if (error.response.status === 409) {
                    setErrorMsg('อีเมลนี้ถูกลงทะเบียนแล้ว กรุณาใช้อีเมลอื่น');
                } else if (error.response.status === 400) {
                    setErrorMsg(errorMessage);
                } else {
                    setErrorMsg(`ข้อผิดพลาดจากเซิร์ฟเวอร์: ${errorMessage}`);
                }
            } else if (error.request) {
                setErrorMsg('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบว่า Backend เปิดอยู่');
            } else {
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
                        text="Create Account"
                        className="font-bold text-3xl tracking-widest uppercase text-center mb-2"
                        speed={3}
                    />
                    <Text className="text-typography-400 text-sm tracking-[0.2em] uppercase">
                        Join our exclusive club
                    </Text>
                </Box>

                <Box className="space-y-4">
                    <Box>
                        <Text className="text-typography-400 text-xs mb-2 uppercase tracking-wide">Full Name</Text>
                        <Input size="xl" className="border-primary-800 bg-background-900 rounded-none focus:border-primary-500">
                            <InputField
                                placeholder="Enter your full name"
                                placeholderTextColor="#666"
                                className="text-white"
                                value={name}
                                onChangeText={setName}
                                autoComplete="name"
                            />
                        </Input>
                    </Box>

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
                                placeholder="Create a password (min 6 chars)"
                                placeholderTextColor="#666"
                                type="password"
                                className="text-white"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                autoComplete="password-new"
                            />
                        </Input>
                    </Box>

                    {errorMsg ? (
                        <Text className="text-red-500 text-sm italic">{errorMsg}</Text>
                    ) : null}
                </Box>

                <Box className="mt-4 md:mt-8 gap-4">
                    <Button
                        size="xl"
                        className="bg-primary-500 rounded-none border border-primary-400 active:bg-primary-600"
                        onPress={handleRegister}
                        isDisabled={isLoading}
                    >
                        {isLoading ? <ButtonSpinner color="$white" /> : <ButtonText className="text-typography-50 text-lg uppercase tracking-widest">Register</ButtonText>}
                    </Button>

                    <Button
                        variant="link"
                        className="mt-2"
                        onPress={() => router.push('/login')}
                    >
                        <ButtonText className="text-typography-600 text-xs text-center">Already have an account? Login</ButtonText>
                    </Button>
                </Box>
            </VStack>
        </Box>
    );
}
