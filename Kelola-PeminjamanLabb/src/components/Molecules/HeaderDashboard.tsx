
import React, { useRef } from "react";

import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { usePathname } from "expo-router";

type HeaderDashboardProps = {
  onLogoutPress: () => void;
  greeting?: string;
  schoolName?: string;
  role?: "Guru" | "Laboran";
  caption?: string;
};

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#37C9D0",
  heading: "#132445",
  muted: "#74829A",
  white: "#FFFFFF",
};

export default function HeaderDashboard({
  onLogoutPress,
  greeting,
  schoolName = "SMK Islamic Center Cirebon",
  role: roleProp,
  caption,
}: HeaderDashboardProps) {
  const pathname = usePathname();

  // Otomatis mengetahui role dari URL.
  // /Guru/dashboard    -> Guru
  // /Laboran/dashboard -> Laboran
  const detectedRole =
    pathname.toLowerCase().startsWith("/laboran")
      ? "Laboran"
      : "Guru";

  // Bisa juga ditentukan manual jika diperlukan.
  const role = roleProp ?? detectedRole;

  const displayGreeting =
    greeting ??
    (role === "Laboran"
      ? "Halo, Laboran 👋🏻"
      : "Halo, Guru 👋🏻");

  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const animate = (value: number) => {
    Animated.timing(scale, {
      toValue: value,
      duration: 130,
      easing: Easing.out(Easing.ease),
      useNativeDriver: Platform.OS !== "web",
    }).start();
  };

  return (
    <View style={styles.header}>
      {/* BRAND */}
      <View style={styles.topLine}>
        <View style={styles.brandMark}>
          <Ionicons
            name="grid-outline"
            size={17}
            color={C.white}
          />
        </View>

        <Text style={styles.brandName}>
          SILAKOM
        </Text>
      </View>

      {/* MAIN HEADER */}
      <View style={styles.mainRow}>
        <View style={styles.textContent}>
          <Text style={styles.caption}>
            {caption ?? `Dashboard ${role}`}
          </Text>

          <Text
            style={styles.greeting}
            numberOfLines={2}
          >
            {displayGreeting}
          </Text>

          <Text
            style={styles.school}
            numberOfLines={2}
          >
            {schoolName}
          </Text>
        </View>

        {/* LOGOUT */}
        <Animated.View
          style={{
            transform: [{ scale }],
          }}
        >
          <Pressable
            onPress={onLogoutPress}
            onPressIn={() => animate(0.92)}
            onPressOut={() => animate(1)}
            accessibilityRole="button"
            accessibilityLabel="Keluar dari akun"
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.logoutPressed,
            ]}
          >
            <Ionicons
              name="log-out-outline"
              size={21}
              color={C.blue}
            />
          </Pressable>
        </Animated.View>
      </View>

      {/* ACCENT */}
      <View style={styles.accentLine}>
        <View style={styles.accentBlue} />
        <View style={styles.accentCyan} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: C.white,
    paddingHorizontal: 22,
    paddingTop: 17,
    paddingBottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: "#E3E9F5",
  },

  topLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  brandMark: {
    width: 27,
    height: 27,
    borderRadius: 8,
    backgroundColor: C.blue,
    alignItems: "center",
    justifyContent: "center",
  },

  brandName: {
    fontSize: 13,
    fontWeight: "900",
    color: "#234EAC",
    letterSpacing: 0.5,
  },

  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 18,
    paddingBottom: 20,
  },

  textContent: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },

  caption: {
    color: C.muted,
    fontSize: 12,
    marginBottom: 6,
  },

  greeting: {
    color: C.heading,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.7,
    lineHeight: 31,
  },

  school: {
    color: "#64748B",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  logoutButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: "#E9EFFF",
    borderWidth: 1,
    borderColor: "#D8E3FD",
    alignItems: "center",
    justifyContent: "center",
  },

  logoutPressed: {
    backgroundColor: "#CBDCFF",
  },

  accentLine: {
    width: 72,
    height: 4,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    flexDirection: "row",
    overflow: "hidden",
  },

  accentBlue: {
    flex: 2,
    backgroundColor: C.blue,
  },

  accentCyan: {
    flex: 1,
    backgroundColor: C.cyan,
  },
});
