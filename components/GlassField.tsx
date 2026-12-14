import React from 'react';
import { StyleProp, StyleSheet, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';

type Props = Omit<TextInputProps, 'style'> & {
  /** Wrapper style (width / flex). */
  style?: StyleProp<ViewStyle>;
  align?: 'left' | 'center';
  invalid?: boolean;
};

/** The one text field: neutral track, hairline border, input type. */
const GlassField = React.forwardRef<TextInput, Props>(function GlassField(
  { style, align = 'left', invalid = false, editable = true, ...input },
  ref,
) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: theme.colors.surface.secondary,
          borderColor: invalid ? theme.colors.negative.border : theme.colors.border.hairline,
          borderRadius: theme.radius.medium,
          borderWidth: theme.size.border,
        },
        !editable && { opacity: theme.opacity.disabled },
        style,
      ]}
    >
      <TextInput
        {...input}
        ref={ref}
        editable={editable}
        placeholderTextColor={theme.colors.text.disabled}
        selectionColor={theme.colors.accent.strong}
        style={[theme.typography.input, styles.input, { color: theme.colors.text.primary, textAlign: align, padding: theme.layout.inputPadding }]}
      />
    </View>
  );
});

export default GlassField;

const styles = StyleSheet.create({
  wrap: { justifyContent: 'center' },
  input: { alignSelf: 'stretch' },
});
