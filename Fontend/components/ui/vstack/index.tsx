import React from 'react';
import type { VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { View, Platform, StyleSheet } from 'react-native';

import { vstackStyle } from './styles';

type IVStackProps = React.ComponentProps<typeof View> &
  VariantProps<typeof vstackStyle>;

const VStack = React.forwardRef<React.ComponentRef<typeof View>, IVStackProps>(
  function VStack({ className, space, reversed, ...props }, ref) {
    const style = Platform.OS === 'web' && props.style ? StyleSheet.flatten(props.style) : props.style;
    return (
      <View
        className={vstackStyle({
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

VStack.displayName = 'VStack';

export { VStack };
