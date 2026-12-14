import React from 'react';
import {
  StyleSheet,
  Platform,
  Text as NativeText,
  TextInput as NativeInput,
  TextProps,
  TextInputProps,
} from 'react-native';

const family = Platform.select({
  android: 'sans-serif',
  ios: 'System',
  default: 'Arial, Helvetica, sans-serif',
});
export function Text({ style, ...props }: TextProps) {
  const flat = StyleSheet.flatten(style);
  const weight = Number(flat?.fontWeight);
  const face = weight >= 800 ? 'BarlowExtra' : weight >= 600 ? 'BarlowBold' : undefined;
  // A bundled face is a specific weight. Asking Android to also synthesize bold distorts it.
  return (
    <NativeText
      {...props}
      style={[
        { fontFamily: family },
        style,
        !flat?.fontFamily && face && { fontFamily: face, fontWeight: 'normal' },
      ]}
    />
  );
}
export const TextInput = React.forwardRef<NativeInput, TextInputProps>(function TextInput(
  { style, placeholderTextColor = '#AABDC7', ...props },
  ref,
) {
  return (
    <NativeInput
      ref={ref}
      {...props}
      placeholderTextColor={placeholderTextColor}
      style={[{ fontFamily: family }, style]}
    />
  );
});
