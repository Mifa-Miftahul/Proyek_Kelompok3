
import React from "react";

import {
  View,
  ScrollView,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import LaboranHeader from "../Molecules/LaboranHeader";
import Toast from "../Molecules/Toast";

import LaboranBottomNavigation, {
  type LaboranRoute,
} from "./LaboranBottomNavigation";

import LaboranSidebar from "./LaboranSidebar";

// ==================== CONSTANTS ====================

const C = {
  background: "#F3F6FC",
  white: "#FFFFFF",
};

const TABLET_MIN = 768;
const LAPTOP_MIN = 1024;

// ==================== TYPES ====================

type Props = {
  title: string;
  description: string;
  icon?: React.ComponentProps<
    typeof MaterialCommunityIcons
  >["name"];
  activeRoute: LaboranRoute;
  toastMessage: string | null;
  children: React.ReactNode;
};

// ==================== MAIN LAYOUT ====================

export default function LaboranScreenLayout({
  title,
  description,
  icon,
  activeRoute,
  toastMessage,
  children,
}: Props) {
  const { width } = useWindowDimensions();

  const wide = width >= TABLET_MIN;
  const compactSidebar = width < LAPTOP_MIN;

  const header = (
    <LaboranHeader
      title={title}
      description={description}
      icon={icon}
    />
  );

  // ==================== TABLET / DESKTOP ====================

  if (wide) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />

        <View style={styles.desktopRow}>
          <LaboranSidebar
            activeRoute={activeRoute}
            compact={compactSidebar}
          />

          <View style={styles.desktopMain}>
            {header}

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={
                styles.desktopScrollContent
              }
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.desktopContent}>
                {children}
              </View>
            </ScrollView>

            <Toast
              message={toastMessage}
              bottom={24}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ==================== MOBILE ====================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.mobileScreen}>
        <View style={styles.mobilePage}>
          {header}

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={
              styles.mobileScrollContent
            }
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>

          <Toast message={toastMessage} />

          <LaboranBottomNavigation
            activeRoute={activeRoute}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.white,
  },

  scroll: {
    flex: 1,
  },

  // MOBILE
  mobileScreen: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    backgroundColor: C.background,
  },

  mobilePage: {
    flex: 1,
    width: "100%",
    maxWidth: 560,
    backgroundColor: C.background,
  },

  mobileScrollContent: {
    paddingHorizontal: 14,
    paddingTop: 17,
    paddingBottom: 30,
  },

  // TABLET / DESKTOP
  desktopRow: {
    flex: 1,
    flexDirection: "row",
  },

  desktopMain: {
    flex: 1,
    minWidth: 0,
    backgroundColor: C.background,
  },

  desktopScrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 45,
  },

  desktopContent: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
  },
});
