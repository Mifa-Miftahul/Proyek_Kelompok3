
import React from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import { useRouter } from "expo-router";

type HeaderProps = {
  title: string;
  description?: string;
  icon?: React.ComponentProps<
    typeof MaterialCommunityIcons
  >["name"];
};

const C = {
  white: "#FFFFFF",
  blue: "#2859D8",
  heading: "#132445",
  muted: "#74829A",
  border: "#E3E9F5",
  iconBackground: "#EAF0FF",
};

export default function LaboranHeader({
  title,
  icon = "view-dashboard-outline",
}: HeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    router.replace("/Laboran/dashboard");
  };

  return (
    <View style={styles.header}>
      {/* TOMBOL KEMBALI */}
      <Pressable
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Kembali ke Dashboard Laboran"
        style={({ pressed }) => [
          styles.backButton,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons
          name="arrow-back"
          size={20}
          color={C.blue}
        />
      </Pressable>

      {/* JUDUL MENU */}
      <View style={styles.textContent}>
        <Text
          style={styles.title}
          numberOfLines={1}
        >
          {title}
        </Text>

        <Text
          style={styles.subtitle}
          numberOfLines={1}
        >
          SILAKOM · Dashboard Laboran
        </Text>
      </View>

      {/* IKON MENU */}
      <View style={styles.iconBox}>
        <MaterialCommunityIcons
          name={icon}
          size={21}
          color={C.blue}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    minHeight: 74,
    backgroundColor: C.white,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 11,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.iconBackground,
    alignItems: "center",
    justifyContent: "center",
  },

  textContent: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 21,
  },

  subtitle: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
    lineHeight: 15,
  },

  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.iconBackground,
    alignItems: "center",
    justifyContent: "center",
  },

  pressed: {
    opacity: 0.65,
  },
});
