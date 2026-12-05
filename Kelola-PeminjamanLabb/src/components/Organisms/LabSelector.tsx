
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import LabCard from "../Molecules/LabCard";

type Lab = {
  id: string;
  name: string;
  location: string;
  room: string;
  capacity: number;
  icon: "monitor" | "lan" | "access-point";
  description: string;
};

type Props = {
  laboratories: Lab[];
  selectedLabId: string;
  onSelectLab: (lab: Lab) => void;
};

export default function LabSelector({
  laboratories,
  selectedLabId,
  onSelectLab,
}: Props) {
  const opacity = useRef(
    new Animated.Value(0)
  ).current;

  const translateY = useRef(
    new Animated.Value(12)
  ).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),

      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [opacity, translateY]);

  if (laboratories.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>
          Belum ada laboratorium tersedia.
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
      {laboratories.map((lab) => (
        <View key={lab.id} style={styles.item}>
          <LabCard
            lab={lab}
            isSelected={selectedLabId === lab.id}
            onPress={() => onSelectLab(lab)}
          />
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

  item: {
    width: "100%",
  },

  empty: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E9F5",
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
  },

  emptyText: {
    color: "#74829A",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
  },
});
