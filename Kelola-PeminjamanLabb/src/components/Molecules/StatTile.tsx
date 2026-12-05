
import React, { useRef } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

type Tone = "blue" | "yellow" | "green" | "red";

const TONES = {
  blue: {
    background: "#E7EEFF",
    iconBackground: "#D2DFFF",
    foreground: "#2859D8",
  },
  yellow: {
    background: "#FFF5DE",
    iconBackground: "#FFE8AC",
    foreground: "#AC720B",
  },
  green: {
    background: "#E1F7EB",
    iconBackground: "#C4EED7",
    foreground: "#168452",
  },
  red: {
    background: "#FFE8E8",
    iconBackground: "#FFD0D3",
    foreground: "#CF4653",
  },
} as const;

type StatTileProps = {
  icon: React.ComponentProps<
    typeof MaterialCommunityIcons
  >["name"];
  value: number | string;
  label: string;
  tone?: Tone;
  onPress?: () => void;
};

export default function StatTile({
  icon,
  value,
  label,
  tone = "blue",
  onPress,
}: StatTileProps) {
  const color = TONES[tone];
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (target: number) => {
    Animated.timing(scale, {
      toValue: target,
      duration: 130,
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
        disabled={!onPress}
        onPressIn={() => {
          if (onPress) animate(0.97);
        }}
        onPressOut={() => {
          if (onPress) animate(1);
        }}
        accessibilityRole={
          onPress ? "button" : undefined
        }
        accessibilityLabel={`${label}: ${value}`}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: color.background },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.topRow}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor:
                  color.iconBackground,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={icon}
              size={23}
              color={color.foreground}
            />
          </View>

          {onPress && (
  <Ionicons
    name="chevron-forward"
    size={18}
    color={color.foreground}
  />
)}
        </View>

        <View style={styles.bottomContent}>
          <Text
            style={styles.value}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {value}
          </Text>

          <Text
            style={styles.label}
            numberOfLines={2}
          >
            {label}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexBasis: "46%",
    flexGrow: 1,
    minWidth: 0,
  },

  card: {
    width: "100%",
    minHeight: 151,
    padding: 16,
    borderRadius: 20,
    justifyContent: "space-between",
  },

  pressed: {
    opacity: 0.78,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  iconBox: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  bottomContent: {
    marginTop: 14,
  },

  value: {
    color: "#18243D",
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -1.1,
    fontVariant: ["tabular-nums"],
  },

  label: {
    color: "#43536A",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 17,
    marginTop: 4,
  },
});
