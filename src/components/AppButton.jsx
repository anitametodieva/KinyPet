import { useEffect, useState } from "react";
import { Animated, Pressable, Text, StyleSheet } from "react-native";
import { COLORS } from "../constants/colors";

export default function AppButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  style,
  textStyle,
}) {
  const isPrimary = variant === "primary";
  const isText = variant === "text";

  const [scale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (disabled) {
      scale.stopAnimation();
      scale.setValue(1);
    }
  }, [disabled, scale]);

  function animateScale(toValue) {
    Animated.spring(scale, {
      toValue,
      speed: 30,
      bounciness: 0,
      useNativeDriver: true,
    }).start();
  }

  return (
    <Animated.View
      style={[
        isText ? styles.textWrapper : styles.wrapper,
        style,
        { transform: [{ scale }] },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          if (!disabled && !isText) {
            animateScale(0.97);
          }
        }}
        onPressOut={() => {
          if (!isText) {
            animateScale(1);
          }
        }}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled }}
        hitSlop={isText ? 8 : 0}
        style={({ pressed }) => [
          styles.button,
          isText
            ? styles.textButton
            : isPrimary
              ? styles.primaryButton
              : styles.secondaryButton,
          pressed && !disabled && styles.pressed,
          disabled && styles.disabled,
        ]}
      >
        <Text
          style={[
            styles.buttonText,
            isText
              ? styles.textButtonText
              : isPrimary
                ? styles.primaryText
                : styles.secondaryText,
            textStyle,
          ]}
        >
          {title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },

  textWrapper: {
    alignSelf: "flex-start",
  },

  button: {
    width: "100%",
    minHeight: 52,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  primaryButton: {
    backgroundColor: COLORS.secondary,
  },

  secondaryButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.secondary,
  },

  textButton: {
    width: "auto",
    minHeight: 0,
    paddingVertical: 4,
    paddingHorizontal: 0,
    borderRadius: 0,
    alignSelf: "flex-start",
  },

  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },

  primaryText: {
    color: COLORS.surface,
  },

  secondaryText: {
    color: COLORS.secondary,
  },

  textButtonText: {
    color: COLORS.primary,
    fontSize: 14,
  },

  pressed: {
    opacity: 0.8,
  },

  disabled: {
    opacity: 0.5,
  },
});
