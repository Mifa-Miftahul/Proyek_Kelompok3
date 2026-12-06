
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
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
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import BookingFilter, {
  type BookingFilterType,
} from "../../components/Molecules/BookingFilter";

import EmptyState from "../../components/Molecules/EmptyState";

import StatTile from "../../components/Molecules/StatTile";

import BottomNavigation from "../../components/Organisms/BottomNavigation";

import GuruRequestDetailModal from "../../components/Organisms/GuruRequestDetailModal";

import RequestCard from "../../components/Organisms/RequestCardDahboard";

import {
  fetchGuruRequests,
  type GuruRequest,
} from "../../lib/guruRequests";

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#37C9D0",
  background: "#F0F4FC",
  white: "#FFFFFF",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
  red: "#CE4653",
};

const VALID_FILTERS: BookingFilterType[] = [
  "Semua",
  "Pending",
  "Disetujui",
  "Ditolak",
];

const ROUTES: Record<string, string> = {
  Dashboard: "/Guru/dashboard",
  JadwalLab: "/Guru/jadwal-lab",
  DaftarLab: "/Guru/daftar-lab",
  BuatPeminjaman: "/Guru/peminjaman",
};

function getValidFilter(
  value?: string | string[]
): BookingFilterType {
  const candidate = Array.isArray(value)
    ? value[0]
    : value;

  return VALID_FILTERS.includes(
    candidate as BookingFilterType
  )
    ? (candidate as BookingFilterType)
    : "Semua";
}

export default function RiwayatGuruScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const isWideScreen = width >= 700;

  // Filter dari Dashboard tetap didukung.
  const params = useLocalSearchParams<{
    filter?: string;
  }>();

  const [filter, setFilter] =
    useState<BookingFilterType>(
      getValidFilter(params.filter)
    );

  const [requests, setRequests] =
    useState<GuruRequest[]>([]);

  const [selected, setSelected] =
    useState<GuruRequest | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  // Sinkronkan filter ketika parameter route berubah.
  useEffect(() => {
    setFilter(getValidFilter(params.filter));
  }, [params.filter]);

  // ================= DATA =================

  const load = useCallback(
    async (silent = false) => {
      try {
        if (!silent) {
          setLoading(true);
        }

        setErrorMessage("");

        const result =
          await fetchGuruRequests();

        setRequests(result.requests);
      } catch (error) {
        console.error(
          "Gagal memuat riwayat Guru:",
          error
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat memuat riwayat."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  // ================= STATISTICS =================

  const counts = useMemo(
    () => ({
      total: requests.length,

      pending: requests.filter(
        (item) =>
          item.bookingStatus === "Pending"
      ).length,

      approved: requests.filter(
        (item) =>
          item.bookingStatus === "Disetujui"
      ).length,

      rejected: requests.filter(
        (item) =>
          item.bookingStatus === "Ditolak"
      ).length,
    }),
    [requests]
  );

  const visibleRequests = useMemo(
    () =>
      filter === "Semua"
        ? requests
        : requests.filter(
            (item) =>
              item.bookingStatus === filter
          ),
    [requests, filter]
  );

  // ================= NAVIGATION =================

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(
        ROUTES.Dashboard as never
      );
    }
  };

  const handleNavigate = (route: string) => {
    const path = ROUTES[route];

    if (!path) return;

    if (route === "Dashboard") {
      router.replace(path as never);
      return;
    }

    router.push(path as never);
  };

  const handleOpen = (item: { id: string }) => {
    const full = requests.find(
      (request) => request.id === item.id
    );

    if (full) {
      setSelected(full);
    }
  };

  const handleRefresh = () => {
    if (refreshing) return;

    setRefreshing(true);
    load(true);
  };

  // ================= EMPTY STATE =================

  const renderEmpty = () => {
    if (loading) {
      return null;
    }

    if (errorMessage) {
      return null;
    }

    return (
      <View style={styles.emptyWrapper}>
        <EmptyState
          icon="time-outline"
          title={
            filter === "Semua"
              ? "Belum ada riwayat"
              : `Tidak ada pengajuan ${filter}`
          }
          description={
            filter === "Semua"
              ? "Pengajuan peminjaman laboratorium yang kamu buat akan muncul di sini."
              : "Belum ada pengajuan dengan status tersebut. Coba pilih filter lainnya."
          }
        />

        {filter !== "Semua" && (
          <Pressable
            onPress={() => setFilter("Semua")}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.emptyAction,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.emptyActionText}>
              Lihat Semua Pengajuan
            </Text>

            <Ionicons
              name="arrow-forward"
              size={17}
              color={C.blue}
            />
          </Pressable>
        )}

        {filter === "Semua" && (
          <Pressable
            onPress={() =>
              handleNavigate("BuatPeminjaman")
            }
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.createButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="add-circle-outline"
              size={19}
              color={C.white}
            />

            <Text style={styles.createButtonText}>
              Buat Peminjaman
            </Text>
          </Pressable>
        )}
      </View>
    );
  };

  // ================= HEADER LIST =================

  const listHeader = (
    <View style={styles.listHeader}>
      {/* HERO */}
      <View style={styles.hero}>
        <View style={styles.heroCircleOne} />
        <View style={styles.heroCircleTwo} />

        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons
              name="clipboard-text-clock-outline"
              size={26}
              color={C.white}
            />
          </View>

          <Ionicons
            name="stats-chart-outline"
            size={22}
            color="#B6D4FF"
          />
        </View>

        <Text style={styles.heroTitle}>
          Pantau setiap
          {"\n"}
          pengajuanmu.
        </Text>

        <Text style={styles.heroDescription}>
          Semua riwayat peminjaman
          laboratorium dan perkembangannya
          tersimpan di satu tempat.
        </Text>

        <View style={styles.heroAccent}>
          <View style={styles.heroAccentBlue} />
          <View style={styles.heroAccentCyan} />
        </View>
      </View>

      {/* STATISTIK */}
      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionAccent} />

          <Text style={styles.sectionTitle}>
            Ringkasan Pengajuan
          </Text>
        </View>

        <Text style={styles.sectionDescription}>
          Ketuk statistik untuk melihat
          pengajuan berdasarkan status.
        </Text>

        <View style={styles.statGrid}>
          <StatTile
            icon="clipboard-text-outline"
            value={counts.total}
            label="Total Pengajuan"
            tone="blue"
            onPress={() => setFilter("Semua")}
          />

          <StatTile
            icon="clipboard-clock-outline"
            value={counts.pending}
            label="Pengajuan Pending"
            tone="yellow"
            onPress={() => setFilter("Pending")}
          />

          <StatTile
            icon="check-circle-outline"
            value={counts.approved}
            label="Pengajuan Disetujui"
            tone="green"
            onPress={() => setFilter("Disetujui")}
          />

          <StatTile
            icon="close-circle-outline"
            value={counts.rejected}
            label="Pengajuan Ditolak"
            tone="red"
            onPress={() => setFilter("Ditolak")}
          />
        </View>
      </View>

      {/* FILTER */}
      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <View
            style={[
              styles.sectionAccent,
              { backgroundColor: "#0F9488" },
            ]}
          />

          <Text style={styles.sectionTitle}>
            Daftar Pengajuan
          </Text>
        </View>

        <Text style={styles.sectionDescription}>
          Pilih status untuk menyaring
          riwayat peminjaman.
        </Text>

        <View style={styles.filterWrap}>
          <BookingFilter
            activeFilter={filter}
            onFilterChange={setFilter}
          />
        </View>

        <View style={styles.resultRow}>
          <Text style={styles.resultText}>
            {visibleRequests.length} pengajuan
            {filter !== "Semua"
              ? ` · ${filter}`
              : ""}
          </Text>

          <Ionicons
            name="list-outline"
            size={18}
            color={C.muted}
          />
        </View>
      </View>

      {/* ERROR */}
      {!!errorMessage && (
        <View style={styles.errorBox}>
          <View style={styles.errorIcon}>
            <Ionicons
              name="alert-circle-outline"
              size={23}
              color={C.red}
            />
          </View>

          <Text style={styles.errorTitle}>
            Riwayat gagal dimuat
          </Text>

          <Text style={styles.errorText}>
            {errorMessage}
          </Text>

          <Pressable
            onPress={() => load()}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="refresh-outline"
              size={17}
              color={C.white}
            />

            <Text style={styles.retryText}>
              Coba Lagi
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  // ================= RENDER =================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
      />

      <View style={styles.screen}>
        <View
          style={[
            styles.page,
            isWideScreen && styles.pageWide,
          ]}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <Pressable
              onPress={handleBack}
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
                Riwayat Pengajuan
              </Text>

              <Text
                style={styles.headerSubtitle}
                numberOfLines={1}
              >
                SILAKOM · Dashboard Guru
              </Text>
            </View>

            <View style={styles.headerButton}>
              <Ionicons
                name="time-outline"
                size={22}
                color={C.blue}
              />
            </View>
          </View>

          {loading && requests.length === 0 ? (
            <View style={styles.loading}>
              <ActivityIndicator
                size="large"
                color={C.blue}
              />

              <Text style={styles.loadingText}>
                Memuat riwayat pengajuan...
              </Text>
            </View>
          ) : (
            <FlatList<GuruRequest>
              style={styles.list}
              data={
                errorMessage
                  ? []
                  : visibleRequests
              }
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.requestItem}>
                  <RequestCard
                    item={item}
                    onPress={handleOpen}
                  />
                </View>
              )}
              ListHeaderComponent={listHeader}
              ListEmptyComponent={renderEmpty}
              contentContainerStyle={
                styles.listContent
              }
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  tintColor={C.blue}
                  colors={[C.blue]}
                />
              }
            />
          )}

          {/* BOTTOM NAVIGATION */}
          <BottomNavigation
            activeRoute="Dashboard"
            onNavigate={handleNavigate}
          />
        </View>
      </View>

      {/* DETAIL MODAL */}
      <GuruRequestDetailModal
        visible={selected !== null}
        request={selected}
        onClose={() => setSelected(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.background,
    paddingTop:
      Platform.OS === "android"
        ? StatusBar.currentHeight ?? 0
        : 0,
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
    opacity: 0.78,
  },

  // LIST
  list: {
    flex: 1,
  },

  listContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 36,
    flexGrow: 1,
  },

  listHeader: {
    marginBottom: 8,
  },

  requestItem: {
    marginBottom: 11,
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
    right: -74,
    top: -77,
    backgroundColor:
      "rgba(93,160,255,0.22)",
  },

  heroCircleTwo: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    bottom: -70,
    left: -48,
    backgroundColor:
      "rgba(55,201,208,0.15)",
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    marginTop: 10,
    maxWidth: 310,
  },

  heroAccent: {
    width: 75,
    height: 4,
    flexDirection: "row",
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
    backgroundColor: C.cyan,
  },

  // SECTIONS
  section: {
    marginTop: 29,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  sectionAccent: {
    width: 4,
    height: 21,
    borderRadius: 4,
    backgroundColor: C.blue,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
    marginBottom: 16,
  },

  // STATISTICS
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
  },

  // FILTER
  filterWrap: {
    marginTop: 2,
    marginBottom: 16,
  },

  resultRow: {
    minHeight: 39,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#DCE5F3",
  },

  resultText: {
    color: C.body,
    fontSize: 12,
    fontWeight: "700",
  },

  // LOADING
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 13,
  },

  loadingText: {
    color: C.muted,
    fontSize: 12,
  },

  // EMPTY
  emptyWrapper: {
    marginTop: 13,
    gap: 13,
  },

  emptyAction: {
    minHeight: 47,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#C6D8FF",
    backgroundColor: C.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
  },

  emptyActionText: {
    color: C.blue,
    fontSize: 12,
    fontWeight: "800",
  },

  createButton: {
    minHeight: 49,
    borderRadius: 13,
    backgroundColor: C.blue,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  createButtonText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },

  // ERROR
  errorBox: {
    backgroundColor: C.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 23,
    marginTop: 15,
    alignItems: "center",
  },

  errorIcon: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: "#FFE8E8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  errorTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
  },

  errorText: {
    color: C.red,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 16,
  },

  retryButton: {
    minHeight: 43,
    backgroundColor: C.blue,
    paddingHorizontal: 20,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  retryText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },
});
