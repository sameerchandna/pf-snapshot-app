// CustomSlider — glass-styled slider built on PanResponder (no external package).
//
// All props are stored in refs so the PanResponder is created exactly once
// (empty deps). This avoids mid-gesture recreation which causes jitter.

import React, { useRef, useMemo, useState } from 'react';
import { LayoutChangeEvent, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../ui/theme/useTheme';

export type CustomSliderProps = {
  min: number;
  max: number;
  step: number;
  value: number;
  onValueChange: (value: number) => void;
  /** Show − / + step buttons on either side of the slider */
  showSteppers?: boolean;
};

export default function CustomSlider({ min, max, step, value, onValueChange, showSteppers = false }: CustomSliderProps) {
  const { theme } = useTheme();
  const thumb = theme.size.sliderThumb;
  const trackHeight = theme.size.sliderTrack;
  const padding = thumb / 2; // half the thumb keeps it inside the container at both ends

  const trackWidthRef = useRef<number>(0);
  const [trackWidth, setTrackWidth] = useState<number>(0);

  const minRef = useRef(min);
  const maxRef = useRef(max);
  const stepRef = useRef(step);
  const onValueChangeRef = useRef(onValueChange);
  const paddingRef = useRef(padding);
  const thumbRef = useRef(thumb);
  minRef.current = min;
  maxRef.current = max;
  stepRef.current = step;
  onValueChangeRef.current = onValueChange;
  paddingRef.current = padding;
  thumbRef.current = thumb;

  const valueRef = useRef<number>(value);
  valueRef.current = value;
  const startValueRef = useRef<number>(value);

  const clampAndSnap = (rawValue: number): number => {
    const s = stepRef.current;
    const lo = minRef.current;
    const hi = maxRef.current;
    const snapped = Math.round((rawValue - lo) / s) * s + lo;
    return Math.max(lo, Math.min(hi, snapped));
  };

  const thumbPos = trackWidth === 0 ? 0 : ((value - min) / (max - min)) * trackWidth;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const tw = trackWidthRef.current;
          const lo = minRef.current;
          const range = maxRef.current - lo;
          const pad = paddingRef.current;
          const currentThumbCenter = tw > 0 ? pad + ((valueRef.current - lo) / range) * tw : 0;
          const touchX = evt.nativeEvent.locationX;

          // Touch on the thumb: drag from the current value (locationX may be thumb-relative).
          if (Math.abs(touchX - currentThumbCenter) < thumbRef.current) {
            startValueRef.current = valueRef.current;
            return;
          }

          // Tap elsewhere on the track: jump there.
          const clamped = Math.max(0, Math.min(tw, touchX - pad));
          const snapped = clampAndSnap(tw > 0 ? lo + (clamped / tw) * range : lo);
          startValueRef.current = snapped;
          onValueChangeRef.current(snapped);
        },
        onPanResponderMove: (_, gestureState) => {
          const tw = trackWidthRef.current;
          if (tw === 0) return;
          const range = maxRef.current - minRef.current;
          onValueChangeRef.current(clampAndSnap(startValueRef.current + (gestureState.dx / tw) * range));
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    trackWidthRef.current = e.nativeEvent.layout.width;
    setTrackWidth(e.nativeEvent.layout.width);
  };

  const track = (
    <View
      style={[styles.container, showSteppers && styles.flex, { height: theme.size.hitTarget, paddingHorizontal: padding }]}
      {...panResponder.panHandlers}
      accessibilityRole="adjustable"
      accessibilityValue={{ min, max, now: value }}
    >
      <View
        style={{ height: thumb, justifyContent: 'center' }}
        onLayout={handleTrackLayout}
      >
        <View
          style={{
            height: trackHeight,
            borderRadius: theme.radius.pill,
            backgroundColor: theme.colors.track,
            boxShadow: theme.shadows.track,
            overflow: 'hidden',
          }}
        >
          <LinearGradient
            colors={theme.colors.ink.fill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ width: thumbPos, height: trackHeight, boxShadow: theme.shadows.fill }}
          />
        </View>
        {trackWidth > 0 && (
          <LinearGradient
            colors={theme.colors.thumb}
            style={[
              styles.thumb,
              {
                width: thumb,
                height: thumb,
                borderRadius: thumb / 2,
                left: thumbPos - thumb / 2,
                boxShadow: theme.shadows.thumb,
              },
            ]}
          />
        )}
      </View>
    </View>
  );

  if (!showSteppers) return track;

  const stepper = (symbol: string, label: string, disabled: boolean, onPress: () => void) => (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={theme.size.hitSlop} accessibilityRole="button" accessibilityLabel={label}>
      {({ pressed }) => (
        <View
          style={{
            width: theme.size.iconButton.lg,
            height: theme.size.iconButton.lg,
            borderRadius: theme.radius.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? theme.colors.surface.pressed : theme.colors.surface.secondary,
          }}
        >
          <Text style={[theme.typography.rowValue, { color: disabled ? theme.colors.text.disabled : theme.colors.text.primary }]}>{symbol}</Text>
        </View>
      )}
    </Pressable>
  );

  return (
    <View style={[styles.stepperRow, { gap: theme.spacing.xs }]}>
      {stepper('−', 'Decrease', value <= min, () => onValueChange(clampAndSnap(value - step)))}
      {track}
      {stepper('+', 'Increase', value >= max, () => onValueChange(clampAndSnap(value + step)))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center' },
  flex: { flex: 1 },
  thumb: { position: 'absolute' },
  stepperRow: { flexDirection: 'row', alignItems: 'center' },
});
