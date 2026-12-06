
import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { supabase } from "../../lib/supabase";

type Role = "guru" | "laboran";

type CallbackStatus =
  | "loading"
  | "success"
  | "error";

const HOME_ROUTE: Record<Role, string> = {
  guru: "/Guru/dashboard",
  laboran: "/Laboran/dashboard",
};

export default function AuthCallbackScreen() {
  const router = useRouter();

  const [status, setStatus] =
    useState<CallbackStatus>("loading");

  const [message, setMessage] = useState(
    "Memverifikasi akun Google dan sesi login..."
  );

  // Mencegah proses callback berjalan
  // dua kali pada React Strict Mode.
  const processing = useRef(false);

  useEffect(() => {
    if (processing.current) return;

    processing.current = true;

    let mounted = true;

    const finishGoogleLogin = async () => {
      try {
        // Pada aplikasi native, hasil OAuth
        // ditangani oleh LoginForm melalui
        // openAuthSessionAsync().
        if (Platform.OS !== "web") {
          if (mounted) {
            setStatus("error");
            setMessage(
              "Selesaikan login Google melalui halaman Login SILAKOM."
            );
          }
          return;
        }

        const url = new URL(
          window.location.href
        );

        const query = url.searchParams;

        const hash = new URLSearchParams(
          url.hash.replace(/^#/, "")
        );

        // Periksa kesalahan dari provider OAuth.
        const oauthError =
          query.get("error_description") ||
          hash.get("error_description") ||
          query.get("error") ||
          hash.get("error");

        if (oauthError) {
          throw new Error(oauthError);
        }

        const code = query.get("code");

        const accessToken =
          hash.get("access_token");

        const refreshToken =
          hash.get("refresh_token");

        if (mounted) {
          setMessage(
            "Menyelesaikan autentikasi Google..."
          );
        }

        // Alur authorization code / PKCE.
        if (code) {
          const {
            error: exchangeError,
          } =
            await supabase.auth
              .exchangeCodeForSession(code);

          if (exchangeError) {
            // Bila Supabase Client sudah
            // memproses callback otomatis,
            // periksa sesi yang ada.
            const {
              data: { user: existingUser },
              error: existingError,
            } = await supabase.auth.getUser();

            if (existingError || !existingUser) {
              throw exchangeError;
            }
          }
        }

        // Alur implicit OAuth:
        // token diberikan melalui URL hash.
        else if (accessToken && refreshToken) {
          const { error: sessionError } =
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

          if (sessionError) {
            throw sessionError;
          }
        }

        // Hapus parameter OAuth dari URL
        // agar token tidak tetap terlihat.
        window.history.replaceState(
          window.history.state,
          "",
          `${url.origin}${url.pathname}`
        );

        if (mounted) {
          setMessage(
            "Memeriksa profil dan hak akses..."
          );
        }

        // Verifikasi pengguna berdasarkan
        // sesi Supabase yang valid.
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error(
            "Sesi Google tidak ditemukan. Silakan login kembali."
          );
        }

        // Ambil profil sesuai tabel users
        // pada proyek SILAKOM.
        const {
          data: profile,
          error: profileError,
        } = await supabase
          .from("users")
          .select(
            "id, nama, nip, role, is_active"
          )
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          throw new Error(
            "Profil gagal dibaca: " +
              profileError.message
          );
        }

        if (!profile) {
          await supabase.auth.signOut();

          throw new Error(
            "Akun Google belum terdaftar sebagai pengguna SILAKOM. Hubungi administrator."
          );
        }

        if (profile.is_active !== true) {
          await supabase.auth.signOut();

          throw new Error(
            "Akun SILAKOM tidak aktif. Hubungi administrator."
          );
        }

        const role = String(
          profile.role ?? ""
        )
          .trim()
          .toLowerCase();

        if (
          role !== "guru" &&
          role !== "laboran"
        ) {
          await supabase.auth.signOut();

          throw new Error(
            "Role akun tidak valid. Hubungi administrator."
          );
        }

        if (!mounted) return;

        setStatus("success");
        setMessage(
          "Login berhasil. Mengalihkan ke dashboard..."
        );

        // Arahkan sesuai role asli pengguna.
        router.replace(
          HOME_ROUTE[role as Role] as never
        );
      } catch (error: unknown) {
        console.error(
          "Google OAuth callback error:",
          error
        );

        if (!mounted) return;

        setStatus("error");
        setMessage(
          error instanceof Error
            ? error.message
            : "Autentikasi Google gagal. Silakan login kembali."
        );
      }
    };

    finishGoogleLogin();

    return () => {
      mounted = false;
    };
  }, [router]);

  const isLoading = status === "loading";
  const isSuccess = status === "success";

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View
          style={[
            styles.iconContainer,
            status === "error" &&
              styles.errorIconContainer,
            isSuccess &&
              styles.successIconContainer,
          ]}
        >
          {isLoading ? (
            <ActivityIndicator
              size="large"
              color="#2859D8"
            />
          ) : (
            <Ionicons
              name={
                isSuccess
                  ? "checkmark-circle-outline"
                  : "alert-circle-outline"
              }
              size={35}
              color={
                isSuccess
                  ? "#168452"
                  : "#CE4653"
              }
            />
          )}
        </View>

        <Text style={styles.brand}>
          SILAKOM
        </Text>

        <Text style={styles.title}>
          {isLoading
            ? "Menyelesaikan Login"
            : isSuccess
            ? "Login Berhasil"
            : "Login Google Gagal"}
        </Text>

        <Text style={styles.description}>
          {message}
        </Text>

        {status === "error" && (
          <Pressable
            onPress={() =>
              router.replace("/" as never)
            }
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="arrow-back"
              size={18}
              color="#FFFFFF"
            />

            <Text style={styles.backText}>
              Kembali ke Login
            </Text>
          </Pressable>
        )}

        {isLoading && (
          <Text style={styles.helperText}>
            Sedang memeriksa sesi dan hak akses akun.
          </Text>
        )}
      </View>
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";

if (Platform.OS === "web") {
  WebBrowser.maybeCompleteAuthSession();
}

export default function AuthCallbackScreen() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#223F91" />

      <Text style={styles.title}>
        Menyelesaikan Login Google
      </Text>

      <Text style={styles.description}>
        Silakan tunggu sebentar dan kembali ke halaman SILAKOM.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: "100%",
    backgroundColor: "#F0F4FC",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 30,
  },

  card: {
    width: "100%",
    maxWidth: 390,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E9F5",
    paddingHorizontal: 25,
    paddingVertical: 34,
    alignItems: "center",
  },

  iconContainer: {
    width: 77,
    height: 77,
    borderRadius: 23,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  errorIconContainer: {
    backgroundColor: "#FFE8E8",
  },

  successIconContainer: {
    backgroundColor: "#E1F7EB",
  },

  brand: {
    color: "#2859D8",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.4,
    marginBottom: 14,
  },

  title: {
    color: "#132445",
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: -0.6,
  },

  description: {
    color: "#64748B",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 12,
  },

  backButton: {
    minHeight: 49,
    width: "100%",
    backgroundColor: "#2859D8",
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 25,
  },

  backText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  pressed: {
    opacity: 0.8,
  },

  helperText: {
    color: "#94A3B8",
    fontSize: 11,
    textAlign: "center",
    marginTop: 24,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F5F7FB",
  },
  title: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: "700",
    color: "#223F91",
  },
  description: {
    marginTop: 8,
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
  },
});
