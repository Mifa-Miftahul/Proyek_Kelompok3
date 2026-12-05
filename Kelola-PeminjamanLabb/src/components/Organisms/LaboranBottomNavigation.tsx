
import React from "react";

import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
  usePathname,
  useRouter,
} from "expo-router";

// ==================== TYPES ====================

export type LaboranRoute =
  | "Dashboard"
  | "JadwalLab"
  | "KelolaLab"
  | "AkunGuru"
  | "Peminjaman"
  | "Riwayat";

type NavigationItem = {
  label: string;
  icon: React.ComponentProps<
    typeof Ionicons
  >["name"];
  route: LaboranRoute;
  path: string;
};

type LaboranBottomNavigationProps = {
  activeRoute: LaboranRoute;
};

// ==================== COLORS ====================

const C = {
  blue: "#2859D8",
  white: "#FFFFFF",
  muted: "#94A3B8",
  border: "#E2E9F5",
  active: "#E8EFFF",
};

// ==================== NAVIGATION ITEMS ====================

export const NAV_ITEMS: NavigationItem[] = [
  {
    label: "Dashboard",
    icon: "home-outline",
    route: "Dashboard",
    path: "/Laboran/dashboard",
  },
  {
    label: "Jadwal Lab",
    icon: "calendar-outline",
    route: "JadwalLab",
    path: "/Laboran/jadwal-lab",
  },
  {
    label: "Detail Lab",
    icon: "business-outline",
    route: "KelolaLab",
    path: "/Laboran/kelola-lab",
  },
  {
    label: "Akun Guru",
    icon: "people-outline",
    route: "AkunGuru",
    path: "/Laboran/akun-guru",
  },
  {
    label: "Peminjaman",
    icon: "clipboard-outline",
    route: "Peminjaman",
    path: "/Laboran/peminjaman-lab",
  },
  {
    label: "Riwayat",
    icon: "time-outline",
    route: "Riwayat",
    path: "/Laboran/riwayat-lab",
  },
];

// ==================== COMPONENT ====================

export default function LaboranBottomNavigation({
  activeRoute,
}: LaboranBottomNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Gunakan URL aktif agar menu tetap
  // benar meskipun halaman dibuka langsung.
  const routeFromPath = NAV_ITEMS.find(
    (item) => item.path === pathname
  )?.route;

  const currentRoute =
    routeFromPath ?? activeRoute;

  const handleNavigate = (
    item: NavigationItem
  ) => {
    if (currentRoute === item.route) {
      return;
    }

    router.replace(item.path as never);
  };

  return (
    <View style={styles.container}>
      <View style={styles.navigation}>
        {NAV_ITEMS.map((item) => {
          const active =
            currentRoute === item.route;

          return (
            <Pressable
              key={item.route}
              onPress={() =>
                handleNavigate(item)
              }
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityState={{
                selected: active,
              }}
              style={({ pressed }) => [
                styles.navItem,
                active && styles.activeItem,
                pressed && styles.pressedItem,
              ]}
            >
              {/* INDIKATOR MENU AKTIF */}
              {active && (
                <View
                  style={styles.activeIndicator}
                />
              )}

              <View
                style={[
                  styles.iconBox,
                  active && styles.activeIconBox,
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={21}
                  color={
                    active
                      ? C.blue
                      : C.muted
                  }
                />
              </View>

              <Text
                style={[
                  styles.label,
                  active && styles.activeLabel,
                ]}
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: C.white,

    borderTopWidth: 1,
    borderTopColor: C.border,

    shadowColor: "#132445",
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 5,

    paddingTop: 7,
    paddingBottom:
      Platform.OS === "ios" ? 12 : 7,
    paddingHorizontal: 7,
  },

  navigation: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",

    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-between",
    gap: 2,
  },

  navItem: {
    flex: 1,
    minWidth: 0,
    minHeight: 62,

    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",

    paddingHorizontal: 1,
    paddingTop: 8,
    paddingBottom: 6,

    position: "relative",
  },

  activeItem: {
    backgroundColor: C.active,
  },

  pressedItem: {
    opacity: 0.72,
  },

  activeIndicator: {
    position: "absolute",
    top: 0,
    alignSelf: "center",

    width: 22,
    height: 3,
    borderRadius: 3,

    backgroundColor: C.blue,
  },

  iconBox: {
    width: 33,
    height: 30,

    alignItems: "center",
    justifyContent: "center",
  },

  activeIconBox: {
    backgroundColor: "#DCE8FF",
    borderRadius: 10,
  },

  label: {
    color: "#74829A",
    fontSize: 9,
    lineHeight: 12,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 4,
    width: "100%",
  },

  activeLabel: {
    color: C.blue,
    fontWeight: "800",
  },
});
