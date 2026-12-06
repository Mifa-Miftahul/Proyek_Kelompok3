
import React from "react";
import {
  View,
  StyleSheet,
  Platform,
} from "react-native";

import BottomNavItem from "../Molecules/BottomNavItem";

type BottomNavigationProps = {
  activeRoute: string;
  onNavigate: (route: string) => void;
};

const NAV_ITEMS = [
  {
    label: "Dashboard",
    icon: "home-outline",
    route: "Dashboard",
  },
  {
    label: "Jadwal Lab",
    icon: "calendar-outline",
    route: "JadwalLab",
  },
  {
    label: "Daftar Lab",
    icon: "business-outline",
    route: "DaftarLab",
  },
  {
    label: "Peminjaman",
    icon: "calendar-clear-outline",
    route: "BuatPeminjaman",
  },
] as const;

export default function BottomNavigation({
  activeRoute,
  onNavigate,
}: BottomNavigationProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {NAV_ITEMS.map((item) => (
          <BottomNavItem
            key={item.route}
            label={item.label}
            icon={item.icon}
            active={activeRoute === item.route}
            onPress={() => onNavigate(item.route)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#F0F4FC",
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: Platform.OS === "ios" ? 12 : 10,
  },

  container: {
    minHeight: 72,
    backgroundColor: "#FFFFFF",
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#DEE7F5",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 5,
    shadowColor: "#173B91",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
});
