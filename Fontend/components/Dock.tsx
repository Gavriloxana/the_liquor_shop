import React from 'react';
import { View, Platform, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    interpolate,
    useDerivedValue,
    Extrapolate,
    SharedValue
} from 'react-native-reanimated';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur'; // use Blur for glass effect if available, or just transparency
import FontAwesome from '@expo/vector-icons/FontAwesome';
import AntDesign from '@expo/vector-icons/AntDesign';

// Configuration
const ICON_SIZE = 40;
const ITEM_WIDTH = 60;
const SPACING = 10;
const MAGNIFICATION = 1.5;
const DISTANCE = 100; // Interaction radius

const DockItem = ({
    icon,
    label,
    isFocused,
    onPress,
    mouseX,
    index,
    totalItems
}: {
    icon: any,
    label: string,
    isFocused: boolean,
    onPress: () => void,
    mouseX: SharedValue<number>,
    index: number,
    totalItems: number
}) => {
    // Calculate center relative to the dock container
    // We assume the dock is centered. 
    // This is tricky without layout measurement. 
    // Simplification: We assume each item has fixed width.
    // But we need the absolute X to know distance from MouseX (which is absolute or relative to container?).
    // A simpler approach for Reanimated on Web: use local x relative to the Dock container.

    // Let's assume mouseX is relative to the Dock Container's left edge.
    // Item center = index * (ITEM_WIDTH) + ITEM_WIDTH / 2
    // But actual positions shift when scaling. 
    // ReactBits implementation uses Framer Motion which handles layout.
    // For Reanimated, simple scaling is easier if we don't reflow (just scale transform).

    // We'll use a fixed transparent container for spacing and scale the inner icon.

    const itemCenter = index * ITEM_WIDTH + ITEM_WIDTH / 2;

    const scale = useDerivedValue(() => {
        if (Platform.OS !== 'web') return 1; // No hover on mobile usually

        const distance = Math.abs(mouseX.value - itemCenter);
        // Map distance to scale
        // 0 distance -> MAGNIFICATION
        // DISTANCE -> 1
        return interpolate(
            distance,
            [0, DISTANCE],
            [MAGNIFICATION, 1],
            Extrapolate.CLAMP
        );
    });

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: withSpring(scale.value, { mass: 0.1, stiffness: 150 }) }],
            marginBottom: withSpring((scale.value - 1) * 20, { mass: 0.1 }) // Lift up slightly
        };
    });

    return (
        <View style={{ width: ITEM_WIDTH, alignItems: 'center', justifyContent: 'flex-end', height: 80 }}>
            {/* Tooltip or Label - Visible on hover or focus? */}
            {isFocused && (
                <Animated.View
                    style={[
                        {
                            position: 'absolute',
                            top: -8,
                            backgroundColor: 'rgba(20, 20, 20, 0.9)',
                            paddingHorizontal: 8,
                            paddingVertical: 2,
                            borderRadius: 6,
                            borderWidth: 1,
                            borderColor: '#D4AF37',
                            zIndex: 100,
                            // Center horizontally relative to parent
                            transform: [{ translateX: 0 }]
                        }
                    ]}
                >
                    <Animated.Text style={{ color: '#D4AF37', fontSize: 11, fontWeight: 'bold', whiteSpace: 'nowrap' } as any}>
                        {label}
                    </Animated.Text>
                </Animated.View>
            )}

            <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
                <Animated.View
                    style={[
                        {
                            width: ICON_SIZE,
                            height: ICON_SIZE,
                            borderRadius: ICON_SIZE / 2,
                            backgroundColor: isFocused ? '#2A2A2A' : '#111',
                            borderWidth: 1,
                            borderColor: isFocused ? '#D4AF37' : '#333',
                            alignItems: 'center',
                            justifyContent: 'center',
                            shadowColor: "#000",
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.5,
                            shadowRadius: 5,
                        },
                        animatedStyle
                    ]}
                >
                    {icon}
                </Animated.View>
            </TouchableOpacity>
        </View>
    );
};

import { useAuth } from '@/hooks/useAuth';

export function Dock({ state, descriptors, navigation }: BottomTabBarProps) {
    const { isAdmin } = useAuth();
    const mouseX = useSharedValue(-1000); // Initialize far away

    if (isAdmin) return null;

    const onPointerMove = (e: any) => {
        // e.nativeEvent.locationX provided by View on Web?
        // On Web, nativeEvent usually has layerX or offsetX.
        // React Native Web maps this.
        if (Platform.OS === 'web') {
            // For some reason RNW might behave differently. 
            // Using e.nativeEvent.locationX is relative to the target, which might be the *item*.
            // We need relative to the container.
            // Best to use onMouseLeave/Move on the container.
            mouseX.value = e.nativeEvent.locationX;
        }
    };

    const onPointerLeave = () => {
        mouseX.value = -1000;
    };

    return (
        <View
            style={styles.dockContainer}
        >
            {/* Glass Background */}
            <View
                style={styles.dockBackdrop}
                onPointerMove={onPointerMove}
                onPointerLeave={onPointerLeave}
            >
                {/* Items */}
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: '100%', paddingBottom: 10 }}>
                    {state.routes.map((route, index) => {
                        const { options } = descriptors[route.key];
                        const isFocused = state.index === index;

                        const label = options.title || route.name;

                        // Icons mapping
                        let iconComp;
                        const color = isFocused ? '#D4AF37' : '#666'; // Gold or Gray

                        // We need to look which icon to show.
                        // The default tabs use tabBarIcon render prop.
                        // We can invoke it? `options.tabBarIcon({ focused: isFocused, color, size: 24 })`
                        if (options.tabBarIcon) {
                            iconComp = options.tabBarIcon({ focused: isFocused, color, size: 24 });
                        } else {
                            // Fallback
                            iconComp = <FontAwesome name="question" size={24} color={color} />;
                        }

                        const onPress = () => {
                            const event = navigation.emit({
                                type: 'tabPress',
                                target: route.key,
                                canPreventDefault: true,
                            });

                            if (!isFocused && !event.defaultPrevented) {
                                navigation.navigate(route.name);
                            }
                        };

                        return (
                            <DockItem
                                key={route.key}
                                index={index}
                                totalItems={state.routes.length}
                                mouseX={mouseX}
                                icon={iconComp}
                                label={label as string}
                                isFocused={isFocused}
                                onPress={onPress}
                            />
                        );
                    })}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    dockContainer: {
        position: 'absolute',
        bottom: 20,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    dockBackdrop: {
        flexDirection: 'row',
        backgroundColor: 'rgba(20, 20, 20, 0.8)', // Dark Glass
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 10,
        paddingTop: 0,
        height: 80, // Sufficient height for scaling
        alignItems: 'flex-end',
        justifyContent: 'center',
        // Shadow for depth
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 20,
    }
});
