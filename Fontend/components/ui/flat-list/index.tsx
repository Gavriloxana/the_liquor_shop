'use client';
import { FlatList as RNFlatList, Platform, StyleSheet } from 'react-native';
import React from 'react';

export const FlatList = React.forwardRef((props: any, ref: any) => {
    const style = Platform.OS === 'web' && props.style ? StyleSheet.flatten(props.style) : props.style;
    const contentContainerStyle = Platform.OS === 'web' && props.contentContainerStyle ? StyleSheet.flatten(props.contentContainerStyle) : props.contentContainerStyle;

    return (
        <RNFlatList
            {...props}
            ref={ref}
            style={style}
            contentContainerStyle={contentContainerStyle}
        />
    );
});
