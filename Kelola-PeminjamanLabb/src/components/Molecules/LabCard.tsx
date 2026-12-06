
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

type Lab = {
  id: string;
  name: string;
  room: string;
  capacity: number;
  icon: "monitor" | "lan" | "access-point";
  description: string;
};

type Props = {
  lab: Lab;
  isSelected: boolean;
  onPress: () => void;
};

const COLORS = {
  primary: "#2859D8",
  activeBackground: "#E9EFFF",
  activeBorder: "#2859D8",
  activeIcon: "#D2DFFF",
  background: "#FFFFFF",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
};

export default function LabCard({
  lab,
  isSelected,
  onPress,
}: Props) {
  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const animateScale = (value: number) => {
    Animated.timing(scale, {
      toValue: value,
      duration: 130,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={{
        width: "100%",
        transform: [{ scale }],
      }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => animateScale(0.985)}
        onPressOut={() => animateScale(1)}
        accessibilityRole="button"
        accessibilityLabel={`Pilih ${lab.name}`}
        accessibilityState={{ selected: isSelected }}
        style={({ pressed }) => [
          styles.card,
          isSelected && styles.selectedCard,
          pressed && styles.pressed,
        ]}
      >
        {isSelected && (
          <View style={styles.activeAccent} />
        )}

        <View style={styles.headerRow}>
          <View
            style={[
              styles.iconBox,
              isSelected && styles.selectedIconBox,
            ]}
          >
            <MaterialCommunityIcons
              name={lab.icon}
              size={25}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.content}>
            <Text
              style={styles.name}
              numberOfLines={2}
            >
              {lab.name}
            </Text>

            {!!lab.description && (
              <Text
                style={styles.description}
                numberOfLines={2}
              >
                {lab.description}
              </Text>
            )}
          </View>

          <Ionicons
            name={
              isSelected
                ? "checkmark-circle"
                : "ellipse-outline"
            }
            size={23}
            color={
              isSelected
                ? COLORS.primary
                : "#CBD5E1"
            }
          />
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons
              name="location-outline"
              size={15}
              color={COLORS.muted}
            />

            <Text
              style={styles.metaText}
              numberOfLines={1}
            >
              {lab.room}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Ionicons
              name="people-outline"
              size={15}
              color={COLORS.muted}
            />

            <Text style={styles.metaText}>
              {lab.capacity} orang
            </Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 19,
    padding: 16,
    overflow: "hidden",
  },

  selectedCard: {
    backgroundColor: COLORS.activeBackground,
    borderColor: COLORS.activeBorder,
  },

  pressed: {
    opacity: 0.85,
  },

  activeAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: COLORS.primary,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#EFF4FA",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  selectedIconBox: {
    backgroundColor: COLORS.activeIcon,
  },

  content: {
    flex: 1,
    minWidth: 0,
  },

  name: {
    color: COLORS.heading,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 20,
  },

  description: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 17,
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: "#DDE6F3",
  },

  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },

  metaText: {
    color: COLORS.body,
    fontSize: 11,
    fontWeight: "500",
    flexShrink: 1,
  },
});
