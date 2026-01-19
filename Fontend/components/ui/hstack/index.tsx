import React from 'react';
import type { VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { View, Platform, StyleSheet } from 'react-native';
import type { ViewProps } from 'react-native';
import { hstackStyle } from './styles';

type IHStackProps = ViewProps & VariantProps<typeof hstackStyle>;

const HStack = React.forwardRef<React.ComponentRef<typeof View>, IHStackProps>(
  function HStack({ className, space, reversed, ...props }, ref) {
    const style = Platform.OS === 'web' && props.style ? StyleSheet.flatten(props.style) : props.style;
    return (
      <View
        className={hstackStyle({
          space,
          reversed: reversed as boolean,
          class: className,
        })}
        {...props}
        style={style}
        ref={ref}
      />
    );
  }
);

HStack.displayName = 'HStack';

export { HStack };
