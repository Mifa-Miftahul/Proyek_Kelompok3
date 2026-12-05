
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  type ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type StatusType = "Pending" | "Accepted" | "Reject";

type StatusBadgeProps = {
  status: StatusType;
  style?: ViewStyle;
};

const STATUS_CONFIG = {
  Pending: {
    label: "Pending",
    background: "#FFFBEB",
    border: "#FDE68A",
    text: "#92400E",
    icon: "time-outline",
  },
  Accepted: {
    label: "Disetujui",
    background: "#F0FDF4",
    border: "#BBF7D0",
    text: "#166534",
    icon: "checkmark-circle-outline",
  },
  Reject: {
    label: "Ditolak",
    background: "#FEF2F2",
    border: "#FECACA",
    text: "#991B1B",
    icon: "close-circle-outline",
  },
} as const;

export default function StatusBadge({
  status,
  style,
}: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.background,
          borderColor: config.border,
        },
        style,
      ]}
      accessibilityRole="text"
      accessibilityLabel={`Status: ${config.label}`}
    >
      <Ionicons
        name={config.icon}
        size={13}
        color={config.text}
      />

      <Text
        style={[
          styles.label,
          { color: config.text },
        ]}
      >
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 27,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },

  label: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "700",
  },
});
