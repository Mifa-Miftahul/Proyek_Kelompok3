
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import {
  useFocusEffect,
  useRouter,
} from "expo-router";

import EmptyState from "../../components/Molecules/EmptyState";
import HeaderDashboard from "../../components/Molecules/HeaderDashboard";
import StatTile from "../../components/Molecules/StatTile";
import StatusBadgeDashboard from "../../components/Molecules/StatusBadgeDashboard";

import BottomNavigation from "../../components/Organisms/BottomNavigation";
import GuruRequestDetailModal from "../../components/Organisms/GuruRequestDetailModal";
import RequestSectionDashboard from "../../components/Organisms/RequestSectionDashboard";

import {
  fetchGuruRequests,
  toDateKey,
  toTimeKey,
  type GuruRequest,
} from "../../lib/guruRequests";

import { supabase } from "../../lib/supabase";

// ==================== COLORS ====================

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  blueBright: "#3B82F6",
  cyan: "#37C9D0",
  background: "#F0F4FC",
  white: "#FFFFFF",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
  red: "#CE4653",
};

const HISTORY_PREVIEW_LIMIT = 3;

// ==================== QUICK ACTIONS ====================

const QUICK_ACTIONS = [
  {
    route: "BuatPeminjaman",
    label: "Pinjam Lab",
    icon: "calendar-plus",
    background: "#E9EFFF",
    foreground: "#2454C5",
  },
  {
    route: "JadwalLab",
    label: "Jadwal Lab",
    icon: "calendar-month-outline",
    background: "#E4F8F6",
    foreground: "#0F9488",
  },
  {
    route: "DaftarLab",
    label: "Daftar Lab",
    icon: "monitor-multiple",
    background: "#FFF0E4",
    foreground: "#DB7A25",
  },
] as const;

const ROUTES: Record<string, string> = {
  Dashboard: "/Guru/dashboard",
  JadwalLab: "/Guru/jadwal-lab",
  DaftarLab: "/Guru/daftar-lab",
  BuatPeminjaman: "/Guru/peminjaman",
  RiwayatPengajuan: "/Guru/riwayat",
};

// ==================== DASHBOARD ====================

export default function DashboardScreen() {
  const router = useRouter();

  const { width } = useWindowDimensions();
  const wide = width >= 700;

  // ==================== STATES ====================

  const [teacherName, setTeacherName] =
    useState("Guru");

  const [requests, setRequests] =
    useState<GuruRequest[]>([]);

  const [laboratoryCount, setLaboratoryCount] =
    useState(0);

  const [selected, setSelected] =
    useState<GuruRequest | null>(null);

  const [showLogoutModal, setShowLogoutModal] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  // Mencegah hasil request lama
  // menimpa hasil request terbaru.
  const loadSequence = useRef(0);

  // ==================== ANIMATION ====================

  const opacity = useRef(
    new Animated.Value(0)
  ).current;

  const translateY = useRef(
    new Animated.Value(18)
  ).current;

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== "web",
      }),

      Animated.timing(translateY, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== "web",
      }),
    ]);

    entrance.start();

    return () => entrance.stop();
  }, [opacity, translateY]);

  // ==================== LOAD DATA ====================

  const load = useCallback(
    async (silent = false) => {
      const currentSequence =
        ++loadSequence.current;

      try {
        if (!silent) {
          setLoading(true);
        }

        setErrorMessage("");

        // Menggunakan data asli Supabase.
        const result = await fetchGuruRequests();

        if (
          currentSequence !==
          loadSequence.current
        ) {
          return;
        }

        setTeacherName(result.teacherName);
        setRequests(result.requests);
        setLaboratoryCount(
          result.laboratoryCount
        );

        setErrorMessage("");

        console.log(
          "Dashboard Guru berhasil dimuat:",
          {
            teacherName: result.teacherName,
            totalRequests:
              result.requests.length,
            laboratoryCount:
              result.laboratoryCount,
          }
        );
      } catch (error: unknown) {
        if (
          currentSequence !==
          loadSequence.current
        ) {
          return;
        }

        console.error(
          "Gagal memuat dashboard Guru:",
          error
        );

        const message =
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat mengambil data.";

        // Tampilkan penyebab sebenarnya.
        setErrorMessage(message);

        // Hindari menampilkan statistik lama
        // sebagai data yang masih valid.
        setTeacherName("Guru");
        setRequests([]);
        setLaboratoryCount(0);
      } finally {
        if (
          currentSequence ===
          loadSequence.current
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      load();

      return () => {
        loadSequence.current += 1;
      };
    }, [load])
  );

  // ==================== REFRESH ====================

  const handleRefresh = () => {
    if (refreshing) return;

    setRefreshing(true);
    load(true);
  };

  // ==================== SUMMARY ====================

  const summary = useMemo(() => {
    const now = new Date();

    const todayKey = toDateKey(now);

    const nowKey =
      `${todayKey} ${toTimeKey(now)}`;

    const pending = requests.filter(
      (item) =>
        item.bookingStatus === "Pending"
    );

    const approved = requests.filter(
      (item) =>
        item.bookingStatus === "Disetujui"
    );

    const rejected = requests.filter(
      (item) =>
        item.bookingStatus === "Ditolak"
    );

    const createdToday = requests.filter(
      (item) => {
        const created = new Date(
          item.createdAt
        );

        return (
          !Number.isNaN(created.getTime()) &&
          toDateKey(created) === todayKey
        );
      }
    );

    const createdTodayIds = new Set(
      createdToday.map((item) => item.id)
    );

    const history = requests.filter(
      (item) =>
        !createdTodayIds.has(item.id)
    );

    const upcoming =
      requests
        .filter(
          (item) =>
            item.bookingStatus !== "Ditolak" &&
            `${item.dateRaw} ${item.endTime}` >=
              nowKey
        )
        .sort((a, b) =>
          `${a.dateRaw} ${a.startTime}`
            .localeCompare(
              `${b.dateRaw} ${b.startTime}`
            )
        )[0] ?? null;

    return {
      pending: pending.length,
      approved: approved.length,
      rejected: rejected.length,
      createdToday,
      history,
      upcoming,
    };
  }, [requests]);

  const historyPreview =
    summary.history.slice(
      0,
      HISTORY_PREVIEW_LIMIT
    );

  // ==================== NAVIGATION ====================

  const goTo = (
    screen: string,
    params: Record<string, string> = {}
  ) => {
    const path = ROUTES[screen];

    if (!path) {
      Alert.alert(
        "Halaman belum tersedia",
        "Rute halaman belum ditentukan."
      );
      return;
    }

    if (screen === "Dashboard") {
      router.replace(path as never);
      return;
    }

    router.push({
      pathname: path as never,
      params,
    });
  };

  const openRequest = (
    item: { id: string }
  ) => {
    const full = requests.find(
      (request) => request.id === item.id
    );

    if (full) {
      setSelected(full);
    }
  };

  const openHistory = (filter?: string) => {
    goTo(
      "RiwayatPengajuan",
      filter ? { filter } : {}
    );
  };

  // ==================== LOGOUT ====================

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      const { error } =
        await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setShowLogoutModal(false);

      setTeacherName("Guru");
      setRequests([]);
      setLaboratoryCount(0);
      setSelected(null);
      setErrorMessage("");

      router.replace("/" as never);
    } catch (error: unknown) {
      console.error(
        "Gagal logout:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "Tidak dapat keluar dari akun.";

      if (
        Platform.OS === "web" &&
        typeof window !== "undefined"
      ) {
        window.alert(
          `Logout Gagal\n\n${message}`
        );
      } else {
        Alert.alert(
          "Logout Gagal",
          message
        );
      }
    } finally {
      setLoggingOut(false);
    }
  };

  // ==================== RENDER ====================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
      />

      <View style={styles.screen}>
        <View
          style={[
            styles.page,
            wide && styles.pageWide,
          ]}
        >
          {/* HEADER */}
          <HeaderDashboard
            greeting={`Halo, ${teacherName} 👋🏻`}
            onLogoutPress={() =>
              setShowLogoutModal(true)
            }
          />

          {/* SCROLL CONTENT */}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={
              styles.content
            }
            showsVerticalScrollIndicator={
              false
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={C.blue}
                colors={[C.blue]}
              />
            }
          >
            {loading ? (
              // ================= LOADING =================
              <View style={styles.loading}>
                <ActivityIndicator
                  size="large"
                  color={C.blue}
                />

                <Text
                  style={styles.loadingText}
                >
                  Memuat dashboard...
                </Text>
              </View>
            ) : errorMessage ? (
              // ================= ERROR =================
              <View style={styles.errorBox}>
                <View style={styles.errorIcon}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={29}
                    color={C.red}
                  />
                </View>

                <Text
                  style={styles.errorTitle}
                >
                  Dashboard Gagal Dimuat
                </Text>

                <Text
                  style={styles.errorDescription}
                >
                  {errorMessage}
                </Text>

                <Pressable
                  onPress={() => load()}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.retryButton,
                    pressed &&
                      styles.pressed,
                  ]}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={18}
                    color={C.white}
                  />

                  <Text
                    style={styles.retryText}
                  >
                    Coba Lagi
                  </Text>
                </Pressable>
              </View>
            ) : (
              // ================= DASHBOARD =================
              <Animated.View
                style={{
                  opacity,
                  transform: [
                    { translateY },
                  ],
                }}
              >
                {/* PEMINJAMAN TERDEKAT */}
                <View style={styles.hero}>
                  <View
                    style={
                      styles.heroDecorationOne
                    }
                  />

                  <View
                    style={
                      styles.heroDecorationTwo
                    }
                  />

                  <View style={styles.heroTop}>
                    <View
                      style={styles.heroHeading}
                    >
                      <Text
                        style={
                          styles.heroEyebrow
                        }
                      >
                        PEMINJAMAN TERDEKAT
                      </Text>

                      <Text
                        style={
                          styles.heroSubtitle
                        }
                      >
                        Aktivitas laboratoriummu
                      </Text>
                    </View>

                    <View
                      style={styles.heroCalendar}
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={23}
                        color={C.white}
                      />
                    </View>
                  </View>

                  {summary.upcoming ? (
                    <Pressable
                      onPress={() =>
                        openRequest(
                          summary.upcoming!
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel={
                        `Lihat detail ${summary.upcoming.lab}`
                      }
                      style={({ pressed }) => [
                        styles.heroInteractive,
                        pressed &&
                          styles.heroPressed,
                      ]}
                    >
                      <View
                        style={styles.heroLabRow}
                      >
                        <View
                          style={
                            styles.heroLabIcon
                          }
                        >
                          <MaterialCommunityIcons
                            name={
                              summary.upcoming
                                .icon
                            }
                            size={25}
                            color={C.white}
                          />
                        </View>

                        <View
                          style={
                            styles.heroLabInfo
                          }
                        >
                          <Text
                            style={
                              styles.heroLabTitle
                            }
                            numberOfLines={2}
                          >
                            {
                              summary.upcoming
                                .lab
                            }
                          </Text>

                          <Text
                            style={
                              styles.heroRoom
                            }
                          >
                            {
                              summary.upcoming
                                .labRoom
                            }
                          </Text>
                        </View>
                      </View>

                      <View
                        style={
                          styles.heroStatus
                        }
                      >
                        <StatusBadgeDashboard
                          status={
                            summary.upcoming
                              .status
                          }
                        />
                      </View>

                      <View
                        style={
                          styles.heroDivider
                        }
                      />

                      <View
                        style={styles.heroMeta}
                      >
                        <View
                          style={
                            styles.heroMetaRow
                          }
                        >
                          <Ionicons
                            name="calendar-outline"
                            size={17}
                            color="#BFD7FF"
                          />

                          <Text
                            style={
                              styles.heroMetaText
                            }
                          >
                            {
                              summary.upcoming
                                .date
                            }
                          </Text>
                        </View>

                        <View
                          style={
                            styles.heroMetaRow
                          }
                        >
                          <Ionicons
                            name="time-outline"
                            size={17}
                            color="#BFD7FF"
                          />

                          <Text
                            style={
                              styles.heroMetaText
                            }
                          >
                            {
                              summary.upcoming
                                .time
                            }
                          </Text>
                        </View>

                        <View
                          style={
                            styles.heroMetaRow
                          }
                        >
                          <Ionicons
                            name="people-outline"
                            size={17}
                            color="#BFD7FF"
                          />

                          <Text
                            style={
                              styles.heroMetaText
                            }
                          >
                            {
                              summary.upcoming
                                .className
                            }
                          </Text>
                        </View>
                      </View>

                      <View
                        style={
                          styles.heroAction
                        }
                      >
                        <Text
                          style={
                            styles.heroActionText
                          }
                        >
                          Lihat detail peminjaman
                        </Text>

                        <Ionicons
                          name="arrow-forward"
                          size={19}
                          color={C.navy}
                        />
                      </View>
                    </Pressable>
                  ) : (
                    <View
                      style={styles.heroEmpty}
                    >
                      <Text
                        style={
                          styles.heroEmptyTitle
                        }
                      >
                        Belum ada jadwal mendatang
                      </Text>

                      <Text
                        style={
                          styles.heroEmptyDescription
                        }
                      >
                        Mulai ajukan peminjaman
                        untuk kegiatan
                        pembelajaranmu.
                      </Text>

                      <Pressable
                        onPress={() =>
                          goTo(
                            "BuatPeminjaman"
                          )
                        }
                        style={({ pressed }) => [
                          styles.heroAction,
                          pressed &&
                            styles.heroPressed,
                        ]}
                      >
                        <Text
                          style={
                            styles.heroActionText
                          }
                        >
                          Buat peminjaman
                        </Text>

                        <Ionicons
                          name="arrow-forward"
                          size={18}
                          color={C.navy}
                        />
                      </Pressable>
                    </View>
                  )}
                </View>

                {/* AKSES CEPAT */}
                <View style={styles.section}>
                  <Text
                    style={
                      styles.sectionTitle
                    }
                  >
                    Akses cepat
                  </Text>

                  <Text
                    style={
                      styles.sectionDescription
                    }
                  >
                    Pilih layanan yang ingin
                    kamu gunakan.
                  </Text>

                  <View
                    style={styles.quickRow}
                  >
                    {QUICK_ACTIONS.map(
                      (action) => (
                        <Pressable
                          key={action.route}
                          onPress={() =>
                            goTo(action.route)
                          }
                          accessibilityRole="button"
                          accessibilityLabel={
                            action.label
                          }
                          style={({
                            pressed,
                          }) => [
                            styles.quickCard,
                            pressed &&
                              styles.quickPressed,
                          ]}
                        >
                          <View
                            style={[
                              styles.quickIcon,
                              {
                                backgroundColor:
                                  action.background,
                              },
                            ]}
                          >
                            <MaterialCommunityIcons
                              name={
                                action.icon
                              }
                              size={25}
                              color={
                                action.foreground
                              }
                            />
                          </View>

                          <Text
                            style={
                              styles.quickText
                            }
                          >
                            {action.label}
                          </Text>

                          <Ionicons
                            name="arrow-forward"
                            size={14}
                            color={
                              action.foreground
                            }
                          />
                        </Pressable>
                      )
                    )}
                  </View>
                </View>

                {/* RINGKASAN */}
                <View style={styles.section}>
                  <Text
                    style={
                      styles.sectionTitle
                    }
                  >
                    Ringkasan pengajuan
                  </Text>

                  <Text
                    style={
                      styles.sectionDescription
                    }
                  >
                    Pantau perkembangan
                    peminjamanmu.
                  </Text>

                  <View
                    style={styles.statGrid}
                  >
                    <StatTile
                      icon="clipboard-clock-outline"
                      value={summary.pending}
                      label="Pengajuan Pending"
                      tone="yellow"
                      onPress={() =>
                        openHistory("Pending")
                      }
                    />

                    <StatTile
                      icon="check-circle-outline"
                      value={summary.approved}
                      label="Pengajuan Disetujui"
                      tone="green"
                      onPress={() =>
                        openHistory(
                          "Disetujui"
                        )
                      }
                    />

                    <StatTile
                      icon="close-circle-outline"
                      value={summary.rejected}
                      label="Pengajuan Ditolak"
                      tone="red"
                      onPress={() =>
                        openHistory("Ditolak")
                      }
                    />

                    <StatTile
                      icon="monitor"
                      value={laboratoryCount}
                      label="Total Laboratorium"
                      tone="blue"
                      onPress={() =>
                        goTo("DaftarLab")
                      }
                    />
                  </View>
                </View>

                {/* PENGAJUAN HARI INI */}
                {summary.createdToday.length >
                  0 && (
                  <View
                    style={styles.section}
                  >
                    <RequestSectionDashboard
                      title="Pengajuan Hari Ini"
                      items={
                        summary.createdToday
                      }
                      onRequestPress={
                        openRequest
                      }
                      style={
                        styles.requestSection
                      }
                    />
                  </View>
                )}

                {/* RIWAYAT */}
                <View style={styles.section}>
                  {historyPreview.length >
                  0 ? (
                    <RequestSectionDashboard
                      title="Riwayat Pengajuan Peminjaman"
                      items={historyPreview}
                      onRequestPress={
                        openRequest
                      }
                      onHeaderPress={() =>
                        openHistory()
                      }
                      showArrow
                      style={
                        styles.requestSection
                      }
                    />
                  ) : (
                    !loading &&
                    summary.createdToday
                      .length === 0 && (
                      <EmptyState
                        icon="time-outline"
                        title="Belum ada riwayat"
                        description="Pengajuan peminjaman yang kamu buat akan muncul di sini."
                      />
                    )
                  )}

                  {requests.length > 0 && (
                    <Pressable
                      onPress={() =>
                        openHistory()
                      }
                      accessibilityRole="button"
                      style={({ pressed }) => [
                        styles.seeAll,
                        pressed &&
                          styles.quickPressed,
                      ]}
                    >
                      <Text
                        style={
                          styles.seeAllText
                        }
                      >
                        Lihat semua riwayat
                        {" "}
                        ({requests.length})
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={18}
                        color={C.blue}
                      />
                    </Pressable>
                  )}
                </View>
              </Animated.View>
            )}
          </ScrollView>

          {/* BOTTOM NAVIGATION */}
          <BottomNavigation
            activeRoute="Dashboard"
            onNavigate={goTo}
          />
        </View>
      </View>

      {/* MODAL DETAIL PEMINJAMAN */}
      <GuruRequestDetailModal
        visible={selected !== null}
        request={selected}
        onClose={() =>
          setSelected(null)
        }
      />

      
{/* ==================== MODAL KONFIRMASI LOGOUT ==================== */}
<Modal
  visible={showLogoutModal}
  transparent
  animationType="fade"
  statusBarTranslucent
  onRequestClose={() => {
    if (!loggingOut) {
      setShowLogoutModal(false);
    }
  }}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalCard}>
      <Text style={styles.modalTitle}>
        Keluar dari SILAKOM?
      </Text>

      <Text style={styles.modalDescription}>
        Apakah kamu yakin ingin keluar dari akun?
      </Text>

      <View style={styles.modalActions}>
        <Pressable
          disabled={loggingOut}
          onPress={() => setShowLogoutModal(false)}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.cancelText}>
            Batal
          </Text>
        </Pressable>

        <Pressable
          disabled={loggingOut}
          onPress={handleLogout}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.pressed,
          ]}
        >
          {loggingOut ? (
            <ActivityIndicator
              size="small"
              color={C.white}
            />
          ) : (
            <Text style={styles.logoutText}>
              Keluar
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  </View>
</Modal>

    </SafeAreaView>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.background,
  },

  screen: {
    flex: 1,
    width: "100%",
    alignItems: "center",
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

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 35,
    flexGrow: 1,
  },

  section: {
    marginTop: 29,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.6,
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
    marginBottom: 16,
  },

  // ==================== HERO ====================

  hero: {
    backgroundColor: C.navy,
    borderRadius: 25,
    padding: 21,
    overflow: "hidden",
    position: "relative",
  },

  heroDecorationOne: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor:
      "rgba(80,155,255,0.19)",
    top: -92,
    right: -72,
  },

  heroDecorationTwo: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor:
      "rgba(55,201,208,0.12)",
    bottom: -75,
    left: -55,
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 23,
  },

  heroHeading: {
    flex: 1,
    paddingRight: 12,
  },

  heroEyebrow: {
    color: "#D2E3FF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  heroSubtitle: {
    color: C.white,
    fontSize: 13,
    fontWeight: "500",
    marginTop: 5,
  },

  heroCalendar: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor:
      "rgba(255,255,255,0.13)",
    alignItems: "center",
    justifyContent: "center",
  },

  heroInteractive: {
    width: "100%",
  },

  heroPressed: {
    opacity: 0.82,
  },

  heroLabRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  heroLabIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor:
      "rgba(255,255,255,0.14)",
  },

  heroLabInfo: {
    flex: 1,
    minWidth: 0,
  },

  heroLabTitle: {
    color: C.white,
    fontSize: 19,
    fontWeight: "800",
    lineHeight: 26,
    letterSpacing: -0.4,
  },

  heroRoom: {
    color: "#BED6FF",
    fontSize: 12,
    marginTop: 4,
  },

  heroStatus: {
    marginTop: 16,
    alignSelf: "flex-start",
  },

  heroDivider: {
    height: 1,
    marginVertical: 17,
    backgroundColor:
      "rgba(255,255,255,0.18)",
  },

  heroMeta: {
    gap: 12,
  },

  heroMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  heroMetaText: {
    color: "#F1F6FF",
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },

  heroAction: {
    minHeight: 46,
    backgroundColor: C.white,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: 20,
  },

  heroActionText: {
    color: C.navy,
    fontSize: 12,
    fontWeight: "800",
  },

  heroEmpty: {
    marginTop: 2,
  },

  heroEmptyTitle: {
    color: C.white,
    fontSize: 19,
    fontWeight: "800",
    lineHeight: 25,
  },

  heroEmptyDescription: {
    color: "#CFE0FF",
    marginTop: 8,
    fontSize: 13,
    lineHeight: 21,
  },

  // ==================== QUICK ACTIONS ====================

  quickRow: {
    flexDirection: "row",
    gap: 10,
  },

  quickCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 136,
    backgroundColor: C.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 15,
    paddingHorizontal: 7,
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  quickIcon: {
    width: 49,
    height: 49,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  quickText: {
    color: C.heading,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },

  quickPressed: {
    opacity: 0.82,
    transform: [
      { scale: 0.97 },
    ],
  },

  // ==================== STATISTICS ====================

  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
  },

  // ==================== REQUESTS ====================

  requestSection: {
    marginBottom: 0,
  },

  seeAll: {
    marginTop: 15,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#CAD9FA",
    backgroundColor: C.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 12,
  },

  seeAllText: {
    fontSize: 12,
    fontWeight: "700",
    color: C.blue,
  },

  // ==================== LOADING ====================

  loading: {
    flex: 1,
    minHeight: 350,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: C.muted,
    fontSize: 12,
    marginTop: 12,
  },

  // ==================== ERROR ====================

  errorBox: {
    backgroundColor: C.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 22,
    alignItems: "center",
    marginTop: 20,
  },

  errorIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#FFE8E8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  errorTitle: {
    color: C.heading,
    fontSize: 17,
    fontWeight: "800",
    textAlign: "center",
  },

  errorDescription: {
    color: C.red,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 20,
  },

  retryButton: {
    minHeight: 47,
    backgroundColor: C.blue,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
    gap: 9,
  },

  retryText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "800",
  },

  pressed: {
    opacity: 0.78,
  },


// ==================== LOGOUT MODAL ====================

modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(14, 29, 62, 0.50)",
  alignItems: "center",
  justifyContent: "center",
  paddingHorizontal: 24,
},

modalCard: {
  width: "100%",
  maxWidth: 360,
  backgroundColor: C.white,
  borderRadius: 18,
  paddingHorizontal: 20,
  paddingTop: 24,
  paddingBottom: 20,
  alignItems: "center",
},

modalTitle: {
  color: C.heading,
  fontSize: 17,
  fontWeight: "800",
  textAlign: "center",
},

modalDescription: {
  color: C.muted,
  fontSize: 12,
  lineHeight: 19,
  textAlign: "center",
  marginTop: 9,
  marginBottom: 22,
},

modalActions: {
  width: "100%",
  flexDirection: "row",
  gap: 10,
},

cancelButton: {
  flex: 1,
  minHeight: 43,
  borderRadius: 11,
  backgroundColor: "#F1F5F9",
  borderWidth: 1,
  borderColor: "#E2E8F0",
  alignItems: "center",
  justifyContent: "center",
},

cancelText: {
  color: C.body,
  fontWeight: "700",
  fontSize: 12,
},

logoutButton: {
  flex: 1,
  minHeight: 43,
  borderRadius: 11,
  backgroundColor: C.blue,
  alignItems: "center",
  justifyContent: "center",
},

logoutText: {
  color: C.white,
  fontWeight: "800",
  fontSize: 12,
},

});
