
import { useEffect } from "react";

import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { supabase } from "@/lib/supabase";

// ==================== COLORS ====================

const C = {
  white: "#FFFFFF",
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#37C9D0",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E3E9F5",
};

// ==================== ROUTES ====================

import SplashBrand from "@/components/Organisms/SplashBrand";
import { supabase } from "@/lib/supabase";

const HOME_ROUTE = {
  guru: "/Guru/dashboard",
  laboran: "/Laboran/dashboard",
} as const;

// ==================== SPLASH SCREEN ====================

export default function SplashScreen() {
  // ==================== INITIALIZE APP ====================

  useEffect(() => {
    let mounted = true;

    const initializeApp = async () => {
      // Splash tampil minimal 1 detik.
      const minimumDelay = new Promise<void>(
        (resolve) => setTimeout(resolve, 1000)
      );

      try {
        // 1. Periksa sesi login.
      // Menjaga splash tetap terlihat minimal 1 detik.
      const minimumDelay = new Promise((resolve) =>
        setTimeout(resolve, 1000)
      );

      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        // 2. Belum login -> halaman login.
        if (!session) {
          await minimumDelay;

          if (mounted) {
            router.replace("/login" as never);
          }

          return;
        }

        // 3. Verifikasi user Supabase.
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          await supabase.auth.signOut();
          await minimumDelay;

          if (mounted) {
            router.replace("/login" as never);
          }

          return;
        }

        // 4. Ambil role dan status akun.
        const {
          data: profile,
          error: profileError,
        } = await supabase
          .from("users")
          .select("role, is_active")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          throw profileError;
        }

        const validRole =
          profile?.role === "guru" ||
          profile?.role === "laboran";

        // 5. Jika akun tidak valid / nonaktif,
        // keluarkan dari sesi.
        if (
          !profile ||
          profile.is_active !== true ||
          !validRole
        ) {
          await supabase.auth.signOut();
          await minimumDelay;

          if (mounted) {
            router.replace("/login" as never);
          }

          return;
        }

        // 6. Masuk ke dashboard sesuai role.
        await minimumDelay;

        if (mounted) {
          router.replace(
            HOME_ROUTE[
              profile.role as keyof typeof HOME_ROUTE
            ] as never
          );
        }
      } catch (error: unknown) {
        console.error(
          "Inisialisasi SILAKOM gagal:",
          error
        );

        await minimumDelay;

        if (mounted) {
          router.replace("/login" as never);
        }
      }
    };

    void initializeApp();

          return;
        }

        // Memastikan session masih valid di sisi Supabase.
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          await supabase.auth.signOut();
          await minimumDelay;

          if (mounted) {
            router.replace("/login" as never);
          }
          return;
        }

        const { data: profile, error: profileError } =
          await supabase
            .from("users")
            .select("role, is_active")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
          throw profileError;
        }

        if (
          !profile ||
          profile.is_active !== true ||
          !(profile.role in HOME_ROUTE)
        ) {
          await supabase.auth.signOut();
          await minimumDelay;

          if (mounted) {
            router.replace("/login" as never);
          }
          return;
        }

        await minimumDelay;

        if (mounted) {
          router.replace(
            HOME_ROUTE[profile.role as keyof typeof HOME_ROUTE] as never
          );
        }
      } catch (error) {
        console.error("Inisialisasi aplikasi gagal:", error);

        await minimumDelay;

        if (mounted) {
          router.replace("/login" as never);
        }
      }
    };

    initializeApp();

    return () => {
      mounted = false;
    };
  }, []);

  // ==================== RENDER ====================

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
      />

      {/* MAIN CONTENT */}
      <View style={styles.main}>
        {/* LOGO */}
        <View style={styles.logoOuter}>
          <View style={styles.logoBox}>
            <Ionicons
              name="grid-outline"
              size={35}
              color={C.white}
            />
          </View>
        </View>

        {/* BRAND */}
        <Text style={styles.brandName}>
          SILAKOM
        </Text>

        {/* ACCENT */}
        <View style={styles.accent}>
          <View style={styles.accentBlue} />
          <View style={styles.accentCyan} />
        </View>

        {/* DESCRIPTION */}
        <Text style={styles.brandDescription}>
          Sistem Informasi Laboratorium
        </Text>

        <Text style={styles.schoolName}>
          SMK Islamic Center Cirebon
        </Text>
      </View>

      {/* LOADING */}
      <View style={styles.loadingArea}>
        <ActivityIndicator
          size="small"
          color={C.blue}
        />

        <Text style={styles.loadingText}>
          Menyiapkan aplikasi...
        </Text>
      </View>

      {/* FOOTER */}
      <View style={styles.footer}>
        <View style={styles.footerDivider} />

        <Text style={styles.footerText}>
          SILAKOM · Laboratory Management System
        </Text>
      </View>
    </SafeAreaView>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },

  // MAIN CONTENT
  main: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
    paddingTop: 45,
  },

  // LOGO
  logoOuter: {
    width: 112,
    height: 112,
    borderRadius: 32,
    backgroundColor: "#EAF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },

  logoBox: {
    width: 78,
    height: 78,
    borderRadius: 23,
    backgroundColor: C.blue,
    alignItems: "center",
    justifyContent: "center",
  },

  // BRAND
  brandName: {
    color: C.navy,
    fontSize: 29,
    fontWeight: "900",
    letterSpacing: 2,
  },

  // ACCENT LINE
  accent: {
    flexDirection: "row",
    width: 65,
    height: 4,
    borderRadius: 6,
    overflow: "hidden",
    marginTop: 15,
    marginBottom: 19,
  },

  accentBlue: {
    flex: 2,
    backgroundColor: C.blue,
  },

  accentCyan: {
    flex: 1,
    backgroundColor: C.cyan,
  },

  // TEXT
  brandDescription: {
    color: C.heading,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 21,
  },

  schoolName: {
    color: C.muted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 8,
  },

  // LOADING
  loadingArea: {
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
    paddingBottom: 30,
  },

  loadingText: {
    color: C.muted,
    fontSize: 11,
    letterSpacing: 0.2,
  },

  // FOOTER
  footer: {
    alignItems: "center",
    paddingHorizontal: 22,
    paddingBottom: 17,
  },

  footerDivider: {
    width: "100%",
    height: 1,
    backgroundColor: C.border,
    marginBottom: 15,
  },

  footerText: {
    color: "#94A3B8",
    fontSize: 10,
    textAlign: "center",
  },
});
