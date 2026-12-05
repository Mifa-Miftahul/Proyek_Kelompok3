
import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import StatusBadge from "./StatusBadge";

type Schedule = {
  id: string;
  day: string;
  date: string;
  time: string;
  subject: string;
  teacher: string;
  className: string;
  status: "Berlangsung" | "Terjadwal";
};

type Props = {
  schedule: Schedule;
};

const COLORS = {
  primary: "#2859D8",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
  paleBlue: "#E7EEFF",
  green: "#168452",
  greenBackground: "#E1F7EB",
};

export default function ScheduleCard({
  schedule,
}: Props) {
  const isOngoing =
    schedule.status === "Berlangsung";

  return (
    <View
      style={[
        styles.card,
        isOngoing && styles.ongoingCard,
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.timeRow}>
          <View style={styles.timeIcon}>
            <Ionicons
              name="time-outline"
              size={19}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.time}>
            {schedule.time}
          </Text>
        </View>

        <StatusBadge
          status={schedule.status}
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.mainContent}>
        <Text style={styles.subject}>
          {schedule.subject}
        </Text>

        <Text style={styles.className}>
          {schedule.className}
        </Text>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Ionicons
            name="person-outline"
            size={16}
            color={COLORS.muted}
          />

          <Text style={styles.detailText}>
            {schedule.teacher}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons
            name="calendar-outline"
            size={16}
            color={COLORS.muted}
          />

          <Text style={styles.detailText}>
            {schedule.day}, {schedule.date}
          </Text>
        </View>
      </View>

      {isOngoing && (
        <View style={styles.ongoingBanner}>
          <View style={styles.ongoingDot} />

          <Text style={styles.ongoingText}>
            Praktikum sedang berlangsung
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 19,
    padding: 16,
  },

  ongoingCard: {
    borderColor: "#B6E8CD",
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flexShrink: 1,
  },

  timeIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.paleBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  time: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "800",
  },

  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "#EDF1F7",
    marginVertical: 15,
  },

  mainContent: {
    marginBottom: 16,
  },

  subject: {
    color: COLORS.heading,
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 23,
  },

  className: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 5,
  },

  details: {
    gap: 10,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
  },

  detailText: {
    flex: 1,
    color: COLORS.body,
    fontSize: 12,
    lineHeight: 18,
  },

  ongoingBanner: {
    marginTop: 17,
    backgroundColor: COLORS.greenBackground,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  ongoingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.green,
  },

  ongoingText: {
    flex: 1,
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "700",
  },
});
