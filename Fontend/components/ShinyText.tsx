import React from 'react';
import { Text, Platform, StyleSheet, TextStyle } from 'react-native';

interface ShinyTextProps {
    text: string;
    disabled?: boolean;
    speed?: number;
    className?: string; // Allow passing Tailwind classes for sizing etc.
    style?: TextStyle;
}

export const ShinyText: React.FC<ShinyTextProps> = ({
    text = '',
    disabled = false,
    speed = 3,
    className = '',
    style
}) => {
    const animationDuration = `${speed}s`;

    if (Platform.OS === 'web') {
        return (
            <div
                className={`shiny-text ${className}`}
                style={{
                    animationDuration,
                    // Pass styles that might be relevant (fontSize, fontWeight) if possible, 
                    // though className is preferred for tailwind.
                    // React Native web parses style prop to CSS, but className is direct.
                    ...style as any
                }}
            >
                {text}
            </div>
        );
    }

    // Native Fallback (Just Gold Text)
    // To support real gradient on native, we'd need expo-linear-gradient and MaskedView.
    // Assuming simple fallback is acceptable for now to avoid installing new native deps that might break build.
    return (
        <Text
            className={`${className} text-[#D4AF37]`}
            style={style}
        >
            {text}
        </Text>
    );
};
