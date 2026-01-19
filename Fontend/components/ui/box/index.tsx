import React from 'react';
import { View, ViewProps, Platform, StyleSheet } from 'react-native';

import type { VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { boxStyle } from './styles';

type IBoxProps = ViewProps &
  VariantProps<typeof boxStyle> & { className?: string };

const Box = React.forwardRef<React.ComponentRef<typeof View>, IBoxProps>(
  function Box({ className, ...props }, ref) {
    const style = Platform.OS === 'web' && props.style ? StyleSheet.flatten(props.style) : props.style;
    return (
      <View ref={ref} {...props} style={style} className={boxStyle({ class: className })} />
    );
  }
);

Box.displayName = 'Box';
export { Box };
