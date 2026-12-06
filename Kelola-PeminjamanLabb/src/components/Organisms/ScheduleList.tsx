
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import ScheduleCard from "../Molecules/ScheduleCard";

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
  schedules: Schedule[];
  selectedDay: string;
};

export default function ScheduleList({
  schedules,
  selectedDay,
}: Props) {
  const opacity = useRef(
    new Animated.Value(0)
  ).current;

  const translateY = useRef(
    new Animated.Value(10)
  ).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(10);

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),

      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [selectedDay, schedules, opacity, translateY]);

  if (schedules.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <Ionicons
            name="calendar-clear-outline"
            size={28}
            color="#2859D8"
          />
        </View>

        <Text style={styles.emptyTitle}>
          Belum ada jadwal
        </Text>

        <Text style={styles.emptyDescription}>
          {selectedDay === "Semua"
            ? "Belum ada jadwal penggunaan untuk laboratorium ini."
            : `Belum ada jadwal penggunaan pada hari ${selectedDay}.`}
        </Text>
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {schedules.map((schedule) => (
        <View
          key={schedule.id}
          style={styles.scheduleItem}
        >
          <ScheduleCard schedule={schedule} />
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 11,
  },

  scheduleItem: {
    width: "100%",
  },

  emptyContainer: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E9F5",
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 30,
    alignItems: "center",
  },

  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#E7EEFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  emptyTitle: {
    color: "#132445",
    fontSize: 15,
    fontWeight: "800",
  },

  emptyDescription: {
    color: "#74829A",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
  },
});
