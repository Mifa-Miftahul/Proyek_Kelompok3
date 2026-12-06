import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import {
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StyleSheet, Text, View } from "react-native";

import { supabase } from "../../lib/supabase";
import LoginButton from "../Molecules/LoginButton";
import LoginInput from "../Molecules/LoginInput";
import GoogleLoginButton from "../Molecules/GoogleLoginButton";

WebBrowser.maybeCompleteAuthSession();

const COLORS = {
  heading: "#0F172A",
  body: "#475569",
  muted: "#64748B",
  primary: "#1D4ED8",
  primarySoft: "#EFF6FF",
  red: "#DC2626",
  green: "#15803D",
};

type Role = "guru" | "laboran";
type LoginStatus = "idle" | "loading" | "success" | "error";

type Errors = {
  nip?: string;
  password?: string;
};

const HOME_ROUTE: Record<Role, string> = {
  guru: "/Guru/dashboard",
  laboran: "/Laboran/dashboard",
};

export default function LoginForm() {
  const [nip, setNip] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [status, setStatus] = useState<LoginStatus>("idle");

  const busy = loading || googleLoading;

  const clearError = () => {
    setLoginError("");
    if (status !== "success") {
      setStatus("idle");
    }
  };

  const showError = (message: string) => {
    setLoginError(message);
    setStatus("error");
  };

  const validate = () => {
    const next: Errors = {};

    if (!nip.trim()) {
      next.nip = "NIP wajib diisi.";
    } else if (!/^\d{8,18}$/.test(nip.trim())) {
      next.nip = "NIP harus berupa angka 8 sampai 18 digit.";
    }

    if (!password) {
      next.password = "Password wajib diisi.";
    } else if (password.length < 6) {
      next.password = "Password minimal 6 karakter.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const navigateByRole = async (userId: string) => {
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("id, nama, nip, role, is_active")
      .eq("id", userId)
      .single();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      throw new Error("Profil pengguna tidak ditemukan.");
    }

    if (!profile.is_active) {
      await supabase.auth.signOut();
      throw new Error("Akun kamu sudah dinonaktifkan. Hubungi Laboran.");
    }

const role = String(profile.role ?? "")
  .trim()
  .toLowerCase() as Role;

// CEK AKUN YANG SEDANG LOGIN
console.log("=== CEK LOGIN SILAKOM ===");
console.log("Auth User ID:", userId);
console.log("Role dari Supabase:", profile.role);
console.log("Status akun:", profile.is_active);
console.log("Tujuan redirect:", HOME_ROUTE[role]);

if (role !== "guru" && role !== "laboran") {
  await supabase.auth.signOut();
  throw new Error("Role akun tidak valid.");
}

    setStatus("success");
    router.replace(HOME_ROUTE[role] as never);
  };

  const handleLogin = async () => {
    if (busy || status === "success") return;

    clearError();

    if (!validate()) {
      setStatus("error");
      return;
    }

    setLoading(true);
    setStatus("loading");

    try {
      // Login menggunakan NIP melalui Edge Function.
      const { data: loginResponse, error: loginFunctionError } =
        await supabase.functions.invoke("login-with-nip", {
          body: {
            nip: nip.trim(),
            password,
          },
        });

      if (
        loginFunctionError ||
        loginResponse?.status !== "success" ||
        !loginResponse?.data?.access_token ||
        !loginResponse?.data?.refresh_token
      ) {
        showError(
          loginResponse?.message ||
            "NIP atau password salah. Periksa kembali lalu coba lagi."
        );
        });

      if (
        loginFunctionError ||
        loginResponse?.status !== "success" ||
        !loginResponse?.data?.access_token ||
        !loginResponse?.data?.refresh_token
      ) {
        setLoginError(
          loginResponse?.message ||
            "NIP atau password salah. Periksa kembali lalu coba lagi.",
        );
        return;
      }

      // Simpan session Supabase hasil autentikasi Edge Function.
      const { data: authData, error: authError } =
        await supabase.auth.setSession({
          access_token: loginResponse.data.access_token,
          refresh_token: loginResponse.data.refresh_token,
        });

      if (authError || !authData.user) {
        setLoginError("Gagal membuat sesi login. Silakan coba lagi.");
        return;
      }


      const { data: authData, error: authError } =
        await supabase.auth.setSession({
          access_token: loginResponse.data.access_token,
          refresh_token: loginResponse.data.refresh_token,
        });

      if (authError || !authData.user) {
        showError("Gagal membuat sesi login. Silakan coba lagi.");
        return;
      }

      await navigateByRole(authData.user.id);
    } catch (error) {
      console.error("Login error:", error);

      showError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan koneksi. Silakan coba lagi."
      );
    } finally {
      setLoading(false);
    }
  };


const handleGoogleLogin = async () => {
  if (busy || status === "success") return;

  clearError();
  setGoogleLoading(true);
  setStatus("loading");

  try {
    const redirectTo =
      Platform.OS === "web"
        ? `${window.location.origin}/auth/callback`
        : Linking.createURL("auth/callback");

    // WEB: gunakan redirect halaman,
    // bukan popup openAuthSessionAsync.
    if (Platform.OS === "web") {
      const { data, error } =
        await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo,
            skipBrowserRedirect: false,
          },
        });

      if (error) throw error;

      // Supabase akan mengarahkan browser
      // ke Google secara otomatis.
      // Hasil login diproses oleh auth/callback.
      if (!data.url) {
        throw new Error(
          "URL autentikasi Google tidak tersedia."
        );
      }

      return;
    }

    // ANDROID / IOS:
    // Pertahankan mekanisme auth session.
    const { data, error } =
      await supabase.auth.signInWithOAuth({
  const handleGoogleLogin = async () => {
    if (googleLoading || loading) return;

    setLoginError("");
    setGoogleLoading(true);

    try {
      const redirectTo = Linking.createURL("auth/callback");
      console.log("Google OAuth redirect URI:", redirectTo);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });

    if (error) throw error;

    if (!data.url) {
      throw new Error(
        "URL login Google tidak tersedia."
      );
    }

    const result =
      await WebBrowser.openAuthSessionAsync(
      if (error) throw error;
      if (!data.url) throw new Error("URL login Google tidak tersedia.");

      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectTo
      );

    if (
      result.type !== "success" ||
      !result.url
    ) {
      if (result.type === "cancel") {
        setStatus("idle");
        return;
      }

      throw new Error(
        "Proses login Google dibatalkan atau gagal."
      );
    }

    const params =
      Linking.parse(result.url).queryParams ?? {};

    if (params.error || params.error_description) {
      throw new Error(
        String(
          params.error_description ||
          params.error
        )
      );
    }

    const code = params.code;

    if (typeof code !== "string") {
      throw new Error(
        "Authorization code tidak ditemukan."
      );
    }

    const {
      data: authData,
      error: authError,
    } = await supabase.auth.exchangeCodeForSession(
      code
    );

    if (authError || !authData.user) {
      throw (
        authError ||
        new Error("Autentikasi Google gagal.")
      );
    }

    await navigateByRole(authData.user.id);
  } catch (error) {
    console.error("Google login error:", error);

    showError(
      error instanceof Error
        ? error.message
        : "Login Google gagal. Silakan coba lagi."
    );
  } finally {
    setGoogleLoading(false);
  }
};

      if (result.type !== "success" || !result.url) {
        if (result.type === "cancel") return;
        throw new Error("Proses login Google dibatalkan atau gagal.");
      }

      const params = Linking.parse(result.url).queryParams ?? {};

      if (params.error || params.error_description) {
        throw new Error(
          String(params.error_description || params.error)
        );
      }

      const code = params.code;

      if (typeof code !== "string") {
        throw new Error("Authorization code tidak ditemukan.");
      }

      const { data: authData, error: authError } =
        await supabase.auth.exchangeCodeForSession(code);

      if (authError || !authData.user) {
        throw authError || new Error("Autentikasi Google gagal.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("id, nama, nip, role, is_active")
        .eq("id", authData.user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        throw new Error("Akun Google belum terhubung dengan akun SILAKOM.");
      }

      if (!profile.is_active) {
        await supabase.auth.signOut();
        throw new Error("Akun kamu sudah dinonaktifkan. Hubungi Laboran.");
      }

      const role = profile.role as Role;

      if (role !== "guru" && role !== "laboran") {
        await supabase.auth.signOut();
        throw new Error("Role akun tidak valid.");
      }

      router.replace(HOME_ROUTE[role] as never);
    } catch (error) {
      console.error("Google login error:", error);
      setLoginError(
        error instanceof Error
          ? error.message
          : "Login Google gagal. Silakan coba lagi."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <View style={styles.container}>

      <View style={styles.heading}>
        <Text style={styles.title}>Masuk ke akun kamu.</Text>
        <Text style={styles.description}>
          Silakan masuk untuk melanjutkan aktivitas pengelolaan laboratorium.
        </Text>
      </View>

      <LoginInput
        label="Nomor Induk Pegawai"
        placeholder="Masukkan NIP"
        value={nip}
        onChangeText={(value) => {
          setNip(value.replace(/\D/g, ""));
          clearError();

          if (errors.nip) {
            setErrors((prev) => ({
              ...prev,
              nip: undefined,
            }));
          }
        }}
        icon="card-outline"
        keyboardType="number-pad"
        returnKeyType="next"
        maxLength={18}
        error={errors.nip}
      />

      <LoginInput
        label="Password"
        placeholder="Masukkan password"
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          clearError();

          if (errors.password) {
            setErrors((prev) => ({
              ...prev,
              password: undefined,
            }));
          }
        }}
        icon="lock-closed-outline"
        secureTextEntry
        showPassword={showPassword}
        onTogglePassword={() => setShowPassword((previous) => !previous)}
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        error={errors.password}
      />

      {status === "loading" && (
        <View style={styles.infoBanner}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={COLORS.primary}
          />
          <Text style={styles.infoText}>
            {googleLoading
              ? "Menghubungkan akun Google..."
              : "Memverifikasi akun dan sesi login..."}
          </Text>
        </View>
      )}

      {status === "success" && (
        <View style={styles.successBanner}>
          <Ionicons
            name="checkmark-circle-outline"
            size={18}
            color={COLORS.green}
          />
          <Text style={styles.successText}>
            Login berhasil. Mengalihkan ke dashboard...
          </Text>
        </View>
      )}

      {!!loginError && (
        <View style={styles.errorBanner}>
          <Ionicons
            name="alert-circle-outline"
            size={18}
            color={COLORS.red}
          />
          <Text style={styles.errorText}>{loginError}</Text>
        </View>
      )}

      <View style={styles.buttonWrap}>
        <LoginButton
          onPress={handleLogin}
          loading={loading}
          disabled={busy || status === "success"}
        />
      </View>
      <LoginButton onPress={handleLogin} loading={loading} />

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>ATAU</Text>
        <View style={styles.dividerLine} />
      </View>

      <View
        pointerEvents={busy || status === "success" ? "none" : "auto"}
        style={busy || status === "success" ? styles.googleDisabled : undefined}
      >
        <GoogleLoginButton
          onPress={handleGoogleLogin}
          loading={googleLoading}
        />
      </View>

      <Text style={styles.footer}>
        Akses hanya untuk pengguna SILAKOM yang sudah terdaftar.
      </Text>
      <GoogleLoginButton
        onPress={handleGoogleLogin}
        loading={googleLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },


  heading: {
    marginBottom: 24,
  },

  title: {
    color: COLORS.heading,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "900",
    letterSpacing: -1.0,
  },

  description: {
    color: COLORS.body,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },

  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
  },

  infoText: {
    flex: 1,
    marginLeft: 8,
    color: COLORS.primary,
    fontSize: 12,
    lineHeight: 18,
  },

  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
  },

  successText: {
    flex: 1,
    marginLeft: 8,
    color: COLORS.green,
    fontSize: 12,
    lineHeight: 18,
  },

  errorBanner: {
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  dividerText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "600",
  },
  loginError: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
  },

  errorText: {
    flex: 1,
    marginLeft: 8,
    color: COLORS.red,
    fontSize: 12,
    lineHeight: 18,
  },

  buttonWrap: {
    marginTop: 4,
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },

  dividerText: {
    marginHorizontal: 12,
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },

  googleDisabled: {
    opacity: 0.55,
  },

  footer: {
    textAlign: "center",
    marginTop: 22,
    color: "#94A3B8",
    fontSize: 11,
    lineHeight: 17,
  },
});