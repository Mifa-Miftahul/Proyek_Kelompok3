
import React, { useRef } from "react";
import {
  Animated,
  Easing,
  Pressable,
  Text,
  View,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type BottomNavItemProps = {
  label: string;
  icon: React.ComponentProps<
    typeof Ionicons
  >["name"];
  active?: boolean;
  onPress: () => void;
};

export default function BottomNavItem({
  label,
  icon,
  active = false,
  onPress,
}: BottomNavItemProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (value: number) => {
    Animated.timing(scale, {
      toValue: value,
      duration: 125,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { transform: [{ scale }] },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => animate(0.92)}
        onPressOut={() => animate(1)}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: active }}
        style={({ pressed }) => [
          styles.item,
          pressed && styles.pressed,
        ]}
      >
        {active && (
          <View style={styles.activeIndicator} />
        )}

        <View
          style={[
            styles.iconContainer,
            active && styles.activeIconContainer,
          ]}
        >
          <Ionicons
            name={icon}
            size={22}
            color={
              active ? "#2859D8" : "#8794AC"
            }
          />
        </View>

        <Text
          style={[
            styles.label,
            active && styles.activeLabel,
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    minWidth: 0,
  },

  item: {
    width: "100%",
    minHeight: 68,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
    gap: 4,
    position: "relative",
  },

  activeIndicator: {
    position: "absolute",
    top: 0,
    width: 24,
    height: 3,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: "#2859D8",
  },

  iconContainer: {
    width: 48,
    height: 35,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  activeIconContainer: {
    backgroundColor: "#E8EFFF",
  },

  label: {
    width: "100%",
    color: "#74829A",
    fontSize: 10,
    lineHeight: 14,
    textAlign: "center",
    fontWeight: "500",
  },

  activeLabel: {
    color: "#2859D8",
    fontWeight: "800",
  },

  pressed: {
    backgroundColor: "#F1F5FF",
  },
});
