
import React, { useRef } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  Text,
  type ViewStyle,
} from "react-native";
import {
  MaterialCommunityIcons,
  Ionicons,
} from "@expo/vector-icons";

import StatusBadgeDashboard from "../Molecules/StatusBadgeDashboard";

type RequestStatus = "Accepted" | "Pending" | "Reject";

type RequestItem = {
  id: string;
  lab: string;
  date: string;
  time: string;
  teacherName: string;
  status: RequestStatus;
  icon: React.ComponentProps<
    typeof MaterialCommunityIcons
  >["name"];
};

interface RequestCardProps {
  item: RequestItem;
  onPress: (item: RequestItem) => void;
  style?: ViewStyle;
}

const COLORS = {
  primary: "#1D4ED8",
  heading: "#0F172A",
  body: "#475569",
  muted: "#64748B",
  white: "#FFFFFF",
  border: "#E5EAF1",
  paleBlue: "#EFF6FF",
};

export default function RequestCard({
  item,
  onPress,
  style,
}: RequestCardProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateScale = (value: number) => {
    Animated.timing(scale, {
      toValue: value,
      duration: 140,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.wrapper,
        style,
        {
          transform: [{ scale }],
        },
      ]}
    >
      <Pressable
        onPress={() => onPress(item)}
        onPressIn={() => animateScale(0.985)}
        onPressOut={() => animateScale(1)}
        accessibilityRole="button"
        accessibilityLabel={`Pengajuan ${item.id}, ${item.lab}, status ${item.status}`}
        style={({ pressed }) => [
          styles.card,
          pressed && styles.pressed,
        ]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.labIcon}>
            <MaterialCommunityIcons
              name={item.icon}
              size={23}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.headerContent}>
            <Text
              style={styles.labName}
              numberOfLines={2}
            >
              {item.lab}
            </Text>

            <Text style={styles.subheading}>
              Pengajuan peminjaman
            </Text>
          </View>

          <StatusBadgeDashboard status={item.status} />
        </View>

        {/* DIVIDER */}
        <View style={styles.divider} />

        {/* DATE & TIME */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={COLORS.muted}
            />
            <Text style={styles.metaText}>
              {item.date}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Ionicons
              name="time-outline"
              size={16}
              color={COLORS.muted}
            />
            <Text style={styles.metaText}>
              {item.time}
            </Text>
          </View>
        </View>

        {/* TEACHER & DETAIL ACTION */}
        <View style={styles.footer}>
          <View style={styles.teacherRow}>
            <Ionicons
              name="person-outline"
              size={16}
              color={COLORS.muted}
            />

            <Text
              style={styles.teacherText}
              numberOfLines={1}
            >
              {item.teacherName}
            </Text>
          </View>

          <View style={styles.arrowWrap}>
            <Ionicons
              name="arrow-forward"
              size={17}
              color={COLORS.primary}
            />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },

  card: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
  },

  pressed: {
    backgroundColor: "#F8FAFC",
    borderColor: "#BFDBFE",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  labIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.paleBlue,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  headerContent: {
    flex: 1,
    minWidth: 0,
  },

  labName: {
    color: COLORS.heading,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19,
  },

  subheading: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 3,
  },

  divider: {
    height: 1,
    backgroundColor: "#EEF1F5",
    marginVertical: 14,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 14,
  },

  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  metaText: {
    color: COLORS.body,
    fontSize: 11,
    fontWeight: "500",
  },

  footer: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  teacherRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  teacherText: {
    flex: 1,
    color: COLORS.body,
    fontSize: 11,
    fontWeight: "500",
  },

  arrowWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.paleBlue,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
});
