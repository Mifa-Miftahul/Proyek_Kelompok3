
import React from "react";
import {
  ScrollView,
  Pressable,
  Text,
  StyleSheet,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { BookingStatus } from "@/constants/bookingData";

export type BookingFilterType =
  | "Semua"
  | BookingStatus;

type Props = {
  activeFilter: BookingFilterType;
  onFilterChange: (
    filter: BookingFilterType
  ) => void;
};

const FILTERS: {
  value: BookingFilterType;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  color: string;
}[] = [
  {
    value: "Semua",
    icon: "grid-outline",
    color: "#2859D8",
  },
  {
    value: "Pending",
    icon: "time-outline",
    color: "#B7791F",
  },
  {
    value: "Disetujui",
    icon: "checkmark-circle-outline",
    color: "#168452",
  },
  {
    value: "Ditolak",
    icon: "close-circle-outline",
    color: "#CE4653",
  },
];

export default function BookingFilter({
  activeFilter,
  onFilterChange,
}: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {FILTERS.map((filter) => {
        const active =
          activeFilter === filter.value;

        return (
          <Pressable
            key={filter.value}
            onPress={() =>
              onFilterChange(filter.value)
            }
            accessibilityRole="button"
            accessibilityLabel={`Filter ${filter.value}`}
            accessibilityState={{
              selected: active,
            }}
            style={({ pressed }) => [
              styles.button,
              active && {
                backgroundColor: filter.color,
                borderColor: filter.color,
              },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={filter.icon}
              size={16}
              color={
                active
                  ? "#FFFFFF"
                  : filter.color
              }
            />

            <Text
              style={[
                styles.text,
                active && styles.activeText,
              ]}
            >
              {filter.value}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 3,
    paddingRight: 14,
  },

  button: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E9F5",
  },

  text: {
    color: "#43536A",
    fontSize: 12,
    fontWeight: "700",
  },

  activeText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  pressed: {
    opacity: 0.77,
    transform: [{ scale: 0.97 }],
  },
});
