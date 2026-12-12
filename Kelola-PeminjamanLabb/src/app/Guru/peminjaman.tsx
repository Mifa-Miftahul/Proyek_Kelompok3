
import React, {
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import { useRouter } from "expo-router";

import InfoNotice from "../../components/Molecules/InfoNotice";

import BookingForm, {
  type BookingFormData,
} from "../../components/Organisms/BookingForm";

import BottomNavigation from "../../components/Organisms/BottomNavigation";

import { supabase } from "../../lib/supabase";

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  white: "#FFFFFF",
  background: "#F0F4FC",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
};

const ROUTES: Record<string, string> = {
  Dashboard: "/Guru/dashboard",
  JadwalLab: "/Guru/jadwal-lab",
  DaftarLab: "/Guru/daftar-lab",
  BuatPeminjaman: "/Guru/peminjaman",
};

function showMessage(
  title: string,
  description: string,
  onConfirm?: () => void
) {
  if (
    Platform.OS === "web" &&
    typeof window !== "undefined"
  ) {
    window.alert(
      `${title}\n\n${description}`
    );

    onConfirm?.();
    return;
  }

  Alert.alert(
    title,
    description,
    [
      {
        text: "Mengerti",
        onPress: onConfirm,
      },
    ],
    {
      cancelable: false,
    }
  );
}

export default function Peminjaman() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [isSigningOut, setIsSigningOut] =
    useState(false);

  const submittingRef = useRef(false);

  const heroOpacity = useRef(
    new Animated.Value(0)
  ).current;

  const heroTranslate = useRef(
    new Animated.Value(16)
  ).current;

  React.useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),

      Animated.timing(heroTranslate, {
        toValue: 0,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [heroOpacity, heroTranslate]);

  // ==================== NAVIGASI ====================

  const handleNavigate = (route: string) => {
    if (isSubmitting || isSigningOut) return;

    if (route === "BuatPeminjaman") return;

    const destination = ROUTES[route];

    if (destination) {
      router.push(destination as never);
    }
  };

  const handleBack = () => {
    if (isSubmitting || isSigningOut) return;

    router.back();
  };

  // ==================== LOGOUT ====================

  const handleLogout = async () => {
    if (isSubmitting || isSigningOut) return;

    setIsSigningOut(true);

    try {
      const { error } =
        await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      router.replace("/login" as never);
    } catch (error) {
      console.error(
        "Gagal logout:",
        error
      );

      showMessage(
        "Logout Gagal",
        "Tidak dapat keluar dari akun. Silakan coba kembali."
      );
    } finally {
      setIsSigningOut(false);
    }
  };

  // ==================== SUBMIT ====================

  const handleSubmit = async (
    data: BookingFormData
  ) => {
    // Mencegah pengiriman ganda.
    if (submittingRef.current) return;

    if (!data.lab) {
      showMessage(
        "Peringatan",
        "Pilih laboratorium terlebih dahulu."
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      // Pastikan sesi guru tersedia.
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.user) {
        showMessage(
          "Sesi Login Berakhir",
          "Silakan login kembali menggunakan akun guru."
        );

        return;
      }

      // RPC asli proyek tetap dipertahankan.
      const {
        data: bookingId,
        error,
      } = await supabase.rpc(
        "ajukan_peminjaman",
        {
          p_id_lab: Number(data.lab.id),
          p_tanggal: data.date,
          p_jam_mulai: data.startTime,
          p_jam_selesai: data.endTime,
          p_kelas: data.className.trim(),
          p_mata_pelajaran:
            data.subject.trim(),
          p_jumlah_siswa: Number(
            data.studentCount
          ),
          p_keperluan: data.purpose.trim(),
        }
      );

      if (error) {
        throw error;
      }

      console.log(
        "Pengajuan berhasil disimpan:",
        bookingId
      );

      const successMessage =
        "Pengajuan peminjaman laboratorium " +
        "berhasil dikirim.\n\n" +
        `Nomor Pengajuan: ${bookingId}\n` +
        "Status: Pending\n\n" +
        "Silakan menunggu persetujuan laboran.";

      showMessage(
        "Pengajuan Berhasil!",
        successMessage,
        () => {
          router.replace(
            "/Guru/dashboard" as never
          );
        }
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "";

      let title = "Pengajuan Gagal";

      let description =
        "Pengajuan belum berhasil disimpan. " +
        "Silakan coba kembali.";

      if (
        message.includes(
          "Jadwal laboratorium sudah terisi"
        )
      ) {
        title = "Jadwal Tidak Tersedia";
        description =
          "Jadwal laboratorium yang kamu pilih " +
          "sudah digunakan. Silakan pilih tanggal " +
          "atau jam lainnya.";
      } else if (
        message.includes(
          "Kapasitas laboratorium"
        )
      ) {
        title = "Kapasitas Terlampaui";
        description = message;
      } else if (
        message.includes("Jumlah siswa")
      ) {
        title = "Jumlah Siswa Tidak Valid";
        description = message;
      } else if (
        message.includes(
          "Laboratorium tidak ditemukan"
        )
      ) {
        title = "Laboratorium Tidak Ditemukan";
        description =
          "Laboratorium yang dipilih tidak ditemukan. " +
          "Silakan pilih laboratorium lain.";
      } else if (
        message.includes("Sesi login") ||
        message.includes("guru aktif")
      ) {
        title = "Akses Ditolak";
        description =
          "Sesi login tidak valid atau akun guru " +
          "sudah tidak aktif. Silakan login kembali.";
      } else if (
        message.includes(
          "Tanggal peminjaman tidak valid"
        )
      ) {
        title = "Tanggal Tidak Valid";
        description = message;
      } else if (
        message.includes(
          "Jam selesai harus setelah jam mulai"
        )
      ) {
        title = "Waktu Tidak Valid";
        description = message;
      } else if (
        message.includes(
          "Semua informasi peminjaman wajib diisi"
        )
      ) {
        title = "Formulir Belum Lengkap";
        description = message;
      }

      showMessage(title, description);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  // ==================== RENDER ====================

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "left", "right", "bottom"]}
    >
      <StatusBar
        barStyle="dark-content"
      />

      <View style={styles.screen}>
        <View
          style={[
            styles.page,
            width >= 700 && styles.pageWide,
          ]}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <Pressable
              onPress={handleBack}
              disabled={isSubmitting || isSigningOut}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              style={({ pressed }) => [
                styles.headerButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="arrow-back"
                size={21}
                color={C.blue}
              />
            </Pressable>

            <View style={styles.headerContent}>
              <Text
                style={styles.headerTitle}
                numberOfLines={1}
              >
                Buat Peminjaman
              </Text>

              <Text style={styles.headerSubtitle}>
                SILAKOM · Dashboard Guru
              </Text>
            </View>

            <Pressable
              onPress={handleLogout}
              disabled={isSubmitting || isSigningOut}
              accessibilityRole="button"
              accessibilityLabel="Keluar dari akun"
              style={({ pressed }) => [
                styles.headerButton,
                pressed && styles.pressed,
              ]}
            >
              {isSigningOut ? (
                <ActivityIndicator
                  size="small"
                  color={C.blue}
                />
              ) : (
                <Ionicons
                  name="log-out-outline"
                  size={21}
                  color={C.blue}
                />
              )}
            </Pressable>
          </View>

          <KeyboardAvoidingView
            style={styles.keyboardArea}
            behavior={
              Platform.OS === "ios"
                ? "padding"
                : undefined
            }
          >
            <ScrollView
              style={styles.scroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={
                styles.scrollContent
              }
            >
              {/* HERO */}
              <Animated.View
                style={[
                  styles.hero,
                  {
                    opacity: heroOpacity,
                    transform: [
                      {
                        translateY:
                          heroTranslate,
                      },
                    ],
                  },
                ]}
              >
                <View style={styles.heroCircleOne} />
                <View style={styles.heroCircleTwo} />

                <View style={styles.heroTop}>
                  <View style={styles.heroIcon}>
                    <MaterialCommunityIcons
                      name="calendar-plus"
                      size={26}
                      color={C.white}
                    />
                  </View>

                  <MaterialCommunityIcons
                    name="monitor-dashboard"
                    size={25}
                    color="#A8C7FF"
                  />
                </View>

                <Text style={styles.heroTitle}>
                  Rencanakan praktikum
                  {"\n"}
                  dengan mudah.
                </Text>

                <Text style={styles.heroDescription}>
                  Ajukan penggunaan laboratorium
                  untuk mendukung kegiatan
                  pembelajaranmu.
                </Text>

                <View style={styles.heroAccent}>
                  <View
                    style={styles.heroAccentBlue}
                  />
                  <View
                    style={styles.heroAccentCyan}
                  />
                </View>
              </Animated.View>

              {/* INFO NOTICE ASLI */}
              <View style={styles.noticeWrapper}>
                <InfoNotice />
              </View>

              {/* FORM BOOKING ASLI */}
              <View style={styles.formSection}>
                <View style={styles.sectionHeading}>
                  <View style={styles.sectionAccent} />

                  <View style={styles.sectionHeadingText}>
                    <Text style={styles.sectionTitle}>
                      Formulir Peminjaman
                    </Text>

                    <Text
                      style={styles.sectionDescription}
                    >
                      Masukkan informasi kegiatan
                      praktikum secara lengkap.
                    </Text>
                  </View>
                </View>

                <BookingForm
                  onSubmit={handleSubmit}
                />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>

          {/* SUBMITTING OVERLAY */}
          {isSubmitting && (
            <View style={styles.submittingOverlay}>
              <View style={styles.submittingCard}>
                <ActivityIndicator
                  size="large"
                  color={C.blue}
                />

                <Text style={styles.submittingTitle}>
                  Mengirim pengajuan...
                </Text>

                <Text style={styles.submittingDescription}>
                  Pengajuan sedang diproses.
                  Jangan tutup halaman ini.
                </Text>
              </View>
            </View>
          )}

          {/* BOTTOM NAVIGATION */}
          <BottomNavigation
            activeRoute="BuatPeminjaman"
            onNavigate={handleNavigate}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.background,
  },

  screen: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    backgroundColor: C.background,
  },

  page: {
    flex: 1,
    width: "100%",
    maxWidth: 560,
    backgroundColor: C.background,
  },

  pageWide: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: C.border,
  },

  // HEADER
  header: {
    backgroundColor: C.white,
    paddingHorizontal: 18,
    paddingVertical: 17,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  headerButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#E9EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  headerContent: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    color: C.heading,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.4,
  },

  headerSubtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5,
  },

  pressed: {
    opacity: 0.75,
  },

  keyboardArea: {
    flex: 1,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 36,
  },

  // HERO
  hero: {
    backgroundColor: C.navy,
    borderRadius: 25,
    padding: 21,
    overflow: "hidden",
    position: "relative",
  },

  heroCircleOne: {
    position: "absolute",
    width: 175,
    height: 175,
    borderRadius: 90,
    right: -69,
    top: -77,
    backgroundColor:
      "rgba(93,160,255,0.22)",
  },

  heroCircleTwo: {
    position: "absolute",
    width: 115,
    height: 115,
    borderRadius: 60,
    bottom: -63,
    left: -48,
    backgroundColor:
      "rgba(55,201,208,0.15)",
  },

  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor:
      "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },

  heroTitle: {
    color: C.white,
    fontSize: 25,
    fontWeight: "900",
    lineHeight: 33,
    letterSpacing: -0.7,
  },

  heroDescription: {
    color: "#D4E3FF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 11,
    maxWidth: 310,
  },

  heroAccent: {
    flexDirection: "row",
    width: 75,
    height: 4,
    borderRadius: 5,
    overflow: "hidden",
    marginTop: 22,
  },

  heroAccentBlue: {
    flex: 2,
    backgroundColor: "#79A8FF",
  },

  heroAccentCyan: {
    flex: 1,
    backgroundColor: "#40D3DA",
  },

  // INTRO
  introRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginTop: 24,
  },

  introIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#E1F7F3",
    alignItems: "center",
    justifyContent: "center",
  },

  introContent: {
    flex: 1,
  },

  introTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
  },

  introDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },

  noticeWrapper: {
    marginTop: 18,
  },

  // FORM SECTION
  formSection: {
    marginTop: 28,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    marginBottom: 18,
  },

  sectionAccent: {
    width: 4,
    height: 35,
    borderRadius: 4,
    backgroundColor: C.blue,
  },

  sectionHeadingText: {
    flex: 1,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },

  // SUBMITTING
  submittingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor:
      "rgba(19,36,69,0.35)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
    padding: 24,
  },

  submittingCard: {
    width: "100%",
    maxWidth: 300,
    backgroundColor: C.white,
    borderRadius: 22,
    paddingHorizontal: 25,
    paddingVertical: 30,
    alignItems: "center",
  },

  submittingTitle: {
    color: C.heading,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 17,
    textAlign: "center",
  },

  submittingDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
  },
});
