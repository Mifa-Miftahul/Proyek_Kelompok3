
import React, {
  useCallback,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import {
  useFocusEffect,
  useRouter,
} from "expo-router";

import HeaderDashboard from "../../components/Molecules/HeaderDashboard";

import LaboranBottomNavigation from "../../components/Organisms/LaboranBottomNavigation";

import { supabase } from "../../lib/supabase";

// ==================== COLORS ====================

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
  green: "#168452",
  amber: "#B7791F",
  red: "#CE4653",
};

type IconName =
  React.ComponentProps<typeof Ionicons>["name"];

type LabIconName =
  React.ComponentProps<typeof MaterialCommunityIcons>["name"];

type RequestItem = {
  id: string;
  teacher: string;
  lab: string;
  icon: LabIconName;
  date: string;
  time: string;
  status: string;
};

type UserRow = {
  id: string;
  nama: string;
};

type LabRow = {
  id_lab: number;
  nama_lab: string;
  icon: string | null;
};

type PeminjamanRow = {
  id_peminjaman: number;
  id_user: string;
  id_lab: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  status: string;
  created_at: string;
};

type StatusAppearance = {
  label: string;
  color: string;
  background: string;
  icon: IconName;
};

function getStatusAppearance(
  status: string
): StatusAppearance {
  const value = String(status ?? "")
    .trim()
    .toLowerCase();

  if (
    ["accepted", "approved", "disetujui"].includes(
      value
    )
  ) {
    return {
      label: "Disetujui",
      color: C.green,
      background: "#E1F7EB",
      icon: "checkmark-circle-outline",
    };
  }

  if (
    ["reject", "rejected", "ditolak"].includes(
      value
    )
  ) {
    return {
      label: "Ditolak",
      color: C.red,
      background: "#FFE8E8",
      icon: "close-circle-outline",
    };
  }

  if (
    ["pending", "menunggu"].includes(value)
  ) {
    return {
      label: "Pending",
      color: C.amber,
      background: "#FFF3DF",
      icon: "time-outline",
    };
  }

  return {
    label: status || "Tidak diketahui",
    color: C.body,
    background: "#EEF2F7",
    icon: "help-circle-outline",
  };
}

function formatDate(value: string) {
  if (!value) return "-";

  const [year, month, day] = value
    .slice(0, 10)
    .split("-")
    .map(Number);

  const date = new Date(year, month - 1, day);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ==================== MENU ====================

const MENU_ITEMS: {
  title: string;
  description: string;
  icon: IconName;
  path: string;
  background: string;
  foreground: string;
}[] = [
  {
    title: "Jadwal Lab",
    description: "Pantau penggunaan laboratorium",
    icon: "calendar-outline",
    path: "/Laboran/jadwal-lab",
    background: "#E8EFFF",
    foreground: C.blue,
  },
  {
    title: "Detail Lab",
    description: "Kelola fasilitas dan perangkat",
    icon: "business-outline",
    path: "/Laboran/kelola-lab",
    background: "#E1F7F3",
    foreground: C.cyan,
  },
  {
    title: "Akun Guru",
    description: "Kelola akses pengguna Guru",
    icon: "people-outline",
    path: "/Laboran/akun-guru",
    background: "#FFF0E1",
    foreground: "#DB8423",
  },
  {
    title: "Peminjaman",
    description: "Tinjau dan proses pengajuan",
    icon: "clipboard-outline",
    path: "/Laboran/peminjaman-lab",
    background: "#EDE9FE",
    foreground: "#7C3AED",
  },
  {
    title: "Riwayat",
    description: "Lihat riwayat peminjaman",
    icon: "time-outline",
    path: "/Laboran/riwayat-lab",
    background: "#E1F7EB",
    foreground: C.green,
  },
  {
    title: "Atur Password NIP",
    description: "Kelola password login NIP",
    icon: "lock-closed-outline",
    path: "/Laboran/atur-password",
    background: "#FFE8E8",
    foreground: C.red,
  },
];

// ==================== STAT CARD ====================

type StatCardProps = {
  value: number;
  title: string;
  icon: IconName;
  background: string;
  foreground: string;
  onPress?: () => void;
};

function StatCard({
  value,
  title,
  icon,
  background,
  foreground,
  onPress,
}: StatCardProps) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={
        onPress ? "button" : undefined
      }
      style={({ pressed }) => [
        styles.statCard,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.statIcon,
          { backgroundColor: background },
        ]}
      >
        <Ionicons
          name={icon}
          size={22}
          color={foreground}
        />
      </View>

      <Text style={styles.statValue}>
        {value}
      </Text>

      <Text style={styles.statTitle}>
        {title}
      </Text>
    </Pressable>
  );
}

// ==================== MENU CARD ====================

function MenuCard({
  item,
  onPress,
}: {
  item: (typeof MENU_ITEMS)[number];
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={item.title}
      style={({ pressed }) => [
        styles.menuCard,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.menuIcon,
          {
            backgroundColor: item.background,
          },
        ]}
      >
        <Ionicons
          name={item.icon}
          size={23}
          color={item.foreground}
        />
      </View>

      <Text style={styles.menuTitle}>
        {item.title}
      </Text>

      <Text style={styles.menuDescription}>
        {item.description}
      </Text>

      <View style={styles.menuArrow}>
        <Ionicons
          name="arrow-forward"
          size={17}
          color={item.foreground}
        />
      </View>
    </Pressable>
  );
}

// ==================== REQUEST CARD ====================

function RequestCard({
  item,
  onPress,
}: {
  item: RequestItem;
  onPress: () => void;
}) {
  const status = getStatusAppearance(item.status);

  return (
    <View style={styles.requestCard}>
      <View style={styles.requestTop}>
        <View style={styles.requestLabIcon}>
          <MaterialCommunityIcons
            name={item.icon}
            size={23}
            color={C.blue}
          />
        </View>

        <View style={styles.requestMain}>
          <Text
            style={styles.requestLab}
            numberOfLines={2}
          >
            {item.lab}
          </Text>

          <Text style={styles.requestId}>
            {item.id}
          </Text>
        </View>

        <View
          style={[
            styles.statusPill,
            {
              backgroundColor:
                status.background,
            },
          ]}
        >
          <Text
            style={[
              styles.statusPillText,
              { color: status.color },
            ]}
          >
            {status.label}
          </Text>
        </View>
      </View>

      <View style={styles.requestDivider} />

      <View style={styles.requestMetaRow}>
        <Ionicons
          name="person-outline"
          size={16}
          color={C.muted}
        />

        <Text style={styles.requestMetaText}>
          {item.teacher}
        </Text>
      </View>

      <View style={styles.requestMetaRow}>
        <Ionicons
          name="calendar-outline"
          size={16}
          color={C.muted}
        />

        <Text style={styles.requestMetaText}>
          {item.date}
        </Text>
      </View>

      <View style={styles.requestMetaRow}>
        <Ionicons
          name="time-outline"
          size={16}
          color={C.muted}
        />

        <Text style={styles.requestMetaText}>
          {item.time}
        </Text>
      </View>

      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Lihat detail ${item.id}`}
        style={({ pressed }) => [
          styles.detailButton,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.detailButtonText}>
          Lihat Detail
        </Text>

        <Ionicons
          name="arrow-forward"
          size={17}
          color={C.blue}
        />
      </Pressable>
    </View>
  );
}

// ==================== DETAIL ROW ====================

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailRowIcon}>
        <Ionicons
          name={icon}
          size={19}
          color={C.blue}
        />
      </View>

      <View style={styles.detailRowContent}>
        <Text style={styles.detailRowLabel}>
          {label}
        </Text>

        <Text style={styles.detailRowValue}>
          {value}
        </Text>
      </View>
    </View>
  );
}

// ==================== DASHBOARD ====================

export default function DashboardLaboran() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const wide = width >= 700;

  const [namaLaboran, setNamaLaboran] =
    useState("Laboran");

  const [requests, setRequests] =
    useState<RequestItem[]>([]);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [namaLaboran, setNamaLaboran] = useState('Laboran');
  const [selectedRequest, setSelectedRequest] =
    useState<RequestItem | null>(null);

  const [totalLab, setTotalLab] =
    useState(0);

  const [totalPerangkat, setTotalPerangkat] =
    useState(0);

  const [pendingCount, setPendingCount] =
    useState(0);

  const [acceptedCount, setAcceptedCount] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [showLogoutModal, setShowLogoutModal] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const loadSequence = useRef(0);

  // ==================== NAVIGATION ====================

  const navigate = (path: string) => {
    router.push(path as never);
  };

  const goToPeminjaman = () => {
    navigate("/Laboran/peminjaman-lab");
  };

  // ==================== FETCH DATA ====================

  const fetchDashboardData = useCallback(
    async (silent = false) => {
      const sequence =
        ++loadSequence.current;

      if (!silent) {
        setLoading(true);
      }

      setErrorMessage("");

      try {
        // 1. CEK SESI
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          throw new Error(
            `Gagal memeriksa sesi: ${sessionError.message}`
          );
        }

        const user = session?.user;

        if (!user) {
          throw new Error(
            "Sesi login tidak ditemukan. Silakan login kembali."
          );
        }

        // 2. VALIDASI LABORAN
        const {
          data: profile,
          error: profileError,
        } = await supabase
          .from("users")
          .select("id, nama, role, is_active")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          throw new Error(
            `Gagal membaca profil: ${profileError.message}`
          );
        }
        const profile = await checkQuery<any>(
          'Memeriksa profil laboran',
          supabase
            .from('users')
            .select('id, nama, role, is_active')
            .eq('id', user.id)
            .maybeSingle()
        );

        if (!profile) {
          throw new Error(
            "Profil pengguna tidak ditemukan."
          );
        }

        const role = String(
          profile.role ?? ""
        )
          .trim()
          .toLowerCase();

        if (
          role !== "laboran" ||
          profile.is_active !== true
        ) {
          throw new Error(
            "Akun bukan Laboran aktif."
          );
        }

        setNamaLaboran(profile.nama || 'Laboran');
      }

        // 3. AMBIL STATISTIK + PENGAJUAN
        const [
          labResult,
          perangkatResult,
          statusResult,
          latestResult,
        ] = await Promise.all([
          supabase
            .from("laboratorium")
            .select("id_lab", {
              count: "exact",
              head: true,
            }),

          supabase
            .from("perangkat")
            .select("jumlah"),

          supabase
            .from("peminjaman")
            .select("status"),

          supabase
            .from("peminjaman")
            .select(
              `
                id_peminjaman,
                id_user,
                id_lab,
                tanggal,
                jam_mulai,
                jam_selesai,
                status,
                created_at
              `
            )
            .order("created_at", {
              ascending: false,
            })
            .limit(3),
        ]);

        if (labResult.error) {
          throw new Error(
            `Mengambil laboratorium: ${labResult.error.message}`
          );
        }

        if (perangkatResult.error) {
          throw new Error(
            `Mengambil perangkat: ${perangkatResult.error.message}`
          );
        }

        if (statusResult.error) {
          throw new Error(
            `Mengambil status pengajuan: ${statusResult.error.message}`
          );
        }

        if (latestResult.error) {
          throw new Error(
            `Mengambil pengajuan terbaru: ${latestResult.error.message}`
          );
        }

        const jumlahPerangkat = (
          perangkatResult.data ?? []
        ).reduce(
          (sum, item) =>
            sum + Number(item.jumlah ?? 0),
          0
        );

        const statusRows =
          statusResult.data ?? [];

        const pending = statusRows.filter(
          (item) =>
            ["pending", "menunggu"].includes(
              String(item.status ?? "")
                .trim()
                .toLowerCase()
            )
        ).length;

        const accepted = statusRows.filter(
          (item) =>
            [
              "accepted",
              "approved",
              "disetujui",
            ].includes(
              String(item.status ?? "")
                .trim()
                .toLowerCase()
            )
        ).length;

        const rows: PeminjamanRow[] =
          latestResult.data ?? [];

        let formattedRequests: RequestItem[] = [];

        // 4. AMBIL NAMA GURU DAN LAB
        if (rows.length > 0) {
          const userIds = [
            ...new Set(
              rows.map((item) => item.id_user)
            ),
          ];

          const labIds = [
            ...new Set(
              rows.map((item) => item.id_lab)
            ),
          ];

          const [
            usersResult,
            labsResult,
          ] = await Promise.all([
            supabase
              .from("users")
              .select("id, nama")
              .in("id", userIds),

            supabase
              .from("laboratorium")
              .select("id_lab, nama_lab, icon")
              .in("id_lab", labIds),
          ]);

          if (usersResult.error) {
            throw new Error(
              `Mengambil nama Guru: ${usersResult.error.message}`
            );
          }

          if (labsResult.error) {
            throw new Error(
              `Mengambil detail lab: ${labsResult.error.message}`
            );
          }

          const userRows: UserRow[] =
            usersResult.data ?? [];

          const labRows: LabRow[] =
            labsResult.data ?? [];

          const userMap = new Map(
            userRows.map((item) => [
              item.id,
              item.nama,
            ])
          );

          const labMap = new Map(
            labRows.map((item) => [
              String(item.id_lab),
              item,
            ])
          );

          formattedRequests = rows.map(
            (item) => {
              const lab = labMap.get(
                String(item.id_lab)
              );

              return {
                id: `PEM-${item.id_peminjaman}`,

                teacher:
                  userMap.get(item.id_user) ??
                  "Guru tidak ditemukan",

                lab:
                  lab?.nama_lab ??
                  "Laboratorium tidak ditemukan",

                icon: (
                  lab?.icon || "monitor"
                ) as LabIconName,

                date: formatDate(
                  item.tanggal
                ),

                time:
                  `${String(item.jam_mulai ?? "").slice(0, 5)} - ` +
                  `${String(item.jam_selesai ?? "").slice(0, 5)}`,

                status: String(
                  item.status ?? "Pending"
                ),
              };
            }
          );
        }

        // Abaikan hasil fetch yang sudah usang.
        if (
          sequence !== loadSequence.current
        ) {
          return;
        }

        setNamaLaboran(
          profile.nama || "Laboran"
        );

        setTotalLab(
          labResult.count ?? 0
        );

        setTotalPerangkat(
          jumlahPerangkat
        );

        setPendingCount(pending);
        setAcceptedCount(accepted);

        setRequests(formattedRequests);

        setErrorMessage("");
      } catch (error: unknown) {
        if (
          sequence !== loadSequence.current
        ) {
          return;
        }

        console.error(
          "Gagal memuat Dashboard Laboran:",
          error
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat memuat Dashboard Laboran."
        );
      } finally {
        if (
          sequence === loadSequence.current
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  // ==================== REALTIME ====================

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();

      const channel = supabase
        .channel("dashboard-laboran-realtime")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "peminjaman",
          },
          () => {
            fetchDashboardData(true);
          }
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "laboratorium",
          },
          () => {
            fetchDashboardData(true);
          }
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "perangkat",
          },
          () => {
            fetchDashboardData(true);
          }
        )
        .subscribe();

      return () => {
        loadSequence.current += 1;
        supabase.removeChannel(channel);
      };
    }, [fetchDashboardData])
  );

  // ==================== REFRESH ====================

  const handleRefresh = () => {
    if (refreshing) return;

    setRefreshing(true);
    fetchDashboardData(true);
  };

  // ==================== LOGOUT ====================

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const { error } =
        await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setShowLogoutModal(false);
      router.replace("/login" as never);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal keluar dari akun.";

      if (
        Platform.OS === "web" &&
        typeof window !== "undefined"
      ) {
        window.alert(message);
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
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "left", "right", "bottom"]}
    >
      <StatusBar
        barStyle="dark-content"
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <HeaderDashboard
        greeting={`Halo, ${namaLaboran} 👋🏻`}
        schoolName="SMK Islamic Center Cirebon"
        onLogoutPress={() => setShowLogoutModal(true)}
      />

      <View style={styles.screen}>
        <View
          style={[
            styles.page,
            wide && styles.pageWide,
          ]}
        >
          <HeaderDashboard
            role="Laboran"
            greeting={`Halo, ${namaLaboran} 👋🏻`}
            schoolName="SMK Islamic Center Cirebon"
            onLogoutPress={() =>
              setShowLogoutModal(true)
            }
          />

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={
              styles.scrollContent
            }
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[C.blue]}
                tintColor={C.blue}
              />
            }
          >
            {loading ? (
              <View style={styles.loading}>
                <ActivityIndicator
                  size="large"
                  color={C.blue}
                />

                <Text style={styles.loadingText}>
                  Memuat Dashboard Laboran...
                </Text>
              </View>
            ) : errorMessage ? (
              <View style={styles.errorCard}>
                <View style={styles.errorIcon}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={30}
                    color={C.red}
                  />
                </View>

                <Text style={styles.errorTitle}>
                  Dashboard Gagal Dimuat
                </Text>

                <Text style={styles.errorText}>
                  {errorMessage}
                </Text>

                <Pressable
                  onPress={() =>
                    fetchDashboardData()
                  }
                  accessibilityRole="button"
                  style={styles.retryButton}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={18}
                    color={C.white}
                  />

                  <Text style={styles.retryText}>
                    Coba Lagi
                  </Text>
                </Pressable>
              </View>
            ) : (
              <>
                {/* HERO */}
                <View style={styles.hero}>
                  <View style={styles.heroCircleOne} />
                  <View style={styles.heroCircleTwo} />

                  <View style={styles.heroTop}>
                    <View style={styles.heroIcon}>
                      <MaterialCommunityIcons
                        name="monitor-dashboard"
                        size={27}
                        color={C.white}
                      />
                    </View>

                    <Ionicons
                      name="settings-outline"
                      size={23}
                      color="#BFD7FF"
                    />
                  </View>

                  <Text style={styles.heroTitle}>
                    Kelola laboratorium
                    {"\n"}
                    lebih terarah.
                  </Text>

                  <Text
                    style={styles.heroDescription}
                  >
                    Pantau fasilitas, perangkat,
                    dan pengajuan peminjaman
                    dalam satu dashboard.
                  </Text>

                  <Pressable
                    onPress={goToPeminjaman}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.heroAction,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.heroActionLeft}>
                      <Ionicons
                        name="clipboard-outline"
                        size={19}
                        color={C.navy}
                      />

                      <Text
                        style={styles.heroActionText}
                      >
                        Tinjau pengajuan
                      </Text>
                    </View>

                    <View style={styles.heroActionRight}>
                      <Text
                        style={styles.heroActionCount}
                      >
                        {pendingCount} pending
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={18}
                        color={C.navy}
                      />
                    </View>
                  </Pressable>
                </View>

                {/* STATISTIK */}
                <View style={styles.section}>
                  <View style={styles.sectionHeading}>
                    <View style={styles.sectionAccent} />
                <Text style={styles.menuTitle}>
                  Peminjaman
                </Text>

                <Text style={styles.menuDescription}>
                  Kelola pengajuan peminjaman
                </Text>
              </Pressable>
              <Pressable
                style={styles.menuCard}
                onPress={() =>
                  router.push('/Laboran/atur-password' as never)
                }
              >
                <View style={styles.menuIcon}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={25}
                    color={COLORS.blue}
                  />
                </View>

                <Text style={styles.menuTitle}>
                  Atur Password NIP
                </Text>

                <Text style={styles.menuDescription}>
                  Buat atau perbarui password login menggunakan NIP
                </Text>
              </Pressable>
            </View>

            {/* PENGAJUAN TERBARU */}

            <View style={styles.requestHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Pengajuan Terbaru
                </Text>

                <Text style={styles.sectionSubtitle}>
                  Daftar pengajuan peminjaman laboratorium
                </Text>
              </View>

              <Pressable onPress={goToPeminjaman}>
                <Text style={styles.seeAll}>
                  Lihat Semua
                </Text>
              </Pressable>
            </View>

            {/* KONDISI PENGAJUAN */}

                    <Text style={styles.sectionTitle}>
                      Ringkasan Laboratorium
                    </Text>
                  </View>

                  <Text
                    style={styles.sectionDescription}
                  >
                    Informasi operasional dan
                    pengajuan terbaru.
                  </Text>

                  <View style={styles.statGrid}>
                    <StatCard
                      title="Total Laboratorium"
                      value={totalLab}
                      icon="business-outline"
                      background="#E8EFFF"
                      foreground={C.blue}
                      onPress={() =>
                        navigate(
                          "/Laboran/kelola-lab"
                        )
                      }
                    />

                    <StatCard
                      title="Total Perangkat"
                      value={totalPerangkat}
                      icon="desktop-outline"
                      background="#EDE9FE"
                      foreground="#7C3AED"
                      onPress={() =>
                        navigate(
                          "/Laboran/kelola-lab"
                        )
                      }
                    />

                    <StatCard
                      title="Pengajuan Pending"
                      value={pendingCount}
                      icon="time-outline"
                      background="#FFF3DF"
                      foreground={C.amber}
                      onPress={goToPeminjaman}
                    />

                    <StatCard
                      title="Peminjaman Disetujui"
                      value={acceptedCount}
                      icon="checkmark-circle-outline"
                      background="#E1F7EB"
                      foreground={C.green}
                      onPress={goToPeminjaman}
                    />
                  </View>
                </View>

                {/* MENU UTAMA */}
                <View style={styles.section}>
                  <View style={styles.sectionHeading}>
                    <View
                      style={[
                        styles.sectionAccent,
                        { backgroundColor: C.cyan },
                      ]}
                    />

                    <Text style={styles.sectionTitle}>
                      Menu Utama
                    </Text>
                  </View>

                  <Text
                    style={styles.sectionDescription}
                  >
                    Akses fitur pengelolaan
                    laboratorium.
                  </Text>

                  <View style={styles.menuGrid}>
                    {MENU_ITEMS.map((item) => (
                      <MenuCard
                        key={item.path}
                        item={item}
                        onPress={() =>
                          navigate(item.path)
                        }
                      />
                    ))}
                  </View>
                </View>

                {/* PENGAJUAN TERBARU */}
                <View style={styles.section}>
                  <View style={styles.requestSectionTop}>
                    <View style={styles.requestHeading}>
                      <View style={styles.sectionHeading}>
                        <View style={styles.sectionAccent} />

                        <Text style={styles.sectionTitle}>
                          Pengajuan Terbaru
                        </Text>
                      </View>

                      <Text
                        style={styles.sectionDescription}
                      >
                        Tiga pengajuan terakhir
                        yang tercatat.
                      </Text>
                    </View>

                    <Pressable
                      onPress={goToPeminjaman}
                      accessibilityRole="button"
                      style={styles.seeAllButton}
                    >
                      <Text
                        style={styles.seeAllText}
                      >
                        Lihat Semua
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={15}
                        color={C.blue}
                      />
                    </Pressable>
                  </View>

                  {requests.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <View style={styles.emptyIcon}>
                        <Ionicons
                          name="file-tray-outline"
                          size={31}
                          color={C.blue}
                        />
                      </View>

                      <Text style={styles.emptyTitle}>
                        Belum ada pengajuan
                      </Text>

                      <Text
                        style={styles.emptyDescription}
                      >
                        Pengajuan peminjaman Guru
                        akan muncul di sini setelah
                        dikirim.
                      </Text>
                    </View>
                  ) : (
                    requests.map((item) => (
                      <RequestCard
                        key={item.id}
                        item={item}
                        onPress={() =>
                          setSelectedRequest(item)
                        }
                      />
                    ))
                  )}
                </View>
              </>
            )}
          </ScrollView>

          <LaboranBottomNavigation
            activeRoute="Dashboard"
          />
        </View>
      </View>

      {/* MODAL DETAIL */}
      <Modal
        visible={selectedRequest !== null}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() =>
          setSelectedRequest(null)
        }
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() =>
              setSelectedRequest(null)
            }
            accessibilityRole="button"
            accessibilityLabel="Tutup detail"
          />

          <View style={styles.detailModal}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>
                  Detail Pengajuan
                </Text>

                <Text style={styles.modalSubtitle}>
                  Informasi peminjaman laboratorium
                </Text>
              </View>

              <Pressable
                onPress={() =>
                  setSelectedRequest(null)
                }
                accessibilityRole="button"
                style={styles.modalCloseIcon}
              >
                <Ionicons
                  name="close"
                  size={21}
                  color={C.body}
                />
              </Pressable>
            </View>

            {selectedRequest && (
              <>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={
                    styles.modalScrollContent
                  }
                >
                  <View style={styles.detailHero}>
                    <View style={styles.detailHeroTop}>
                      <View style={styles.detailLabIcon}>
                        <MaterialCommunityIcons
                          name={selectedRequest.icon}
                          size={27}
                          color={C.white}
                        />
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text
                          style={styles.detailLabTitle}
                        >
                          {selectedRequest.lab}
                        </Text>

                        <Text
                          style={styles.detailLabId}
                        >
                          {selectedRequest.id}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {(() => {
                    const status =
                      getStatusAppearance(
                        selectedRequest.status
                      );

                    return (
                      <View
                        style={[
                          styles.detailStatus,
                          {
                            backgroundColor:
                              status.background,
                          },
                        ]}
                      >
                        <Ionicons
                          name={status.icon}
                          size={20}
                          color={status.color}
                        />

                        <Text
                          style={[
                            styles.detailStatusText,
                            { color: status.color },
                          ]}
                        >
                          Status: {status.label}
                        </Text>
                      </View>
                    );
                  })()}

                  <Text style={styles.detailSectionTitle}>
                    Informasi Peminjaman
                  </Text>

                  <View style={styles.detailInfoCard}>
                    <DetailRow
                      icon="person-outline"
                      label="Nama Guru"
                      value={selectedRequest.teacher}
                    />

                    <View style={styles.divider} />

                    <DetailRow
                      icon="calendar-outline"
                      label="Tanggal"
                      value={selectedRequest.date}
                    />

                    <View style={styles.divider} />

                    <DetailRow
                      icon="time-outline"
                      label="Waktu"
                      value={selectedRequest.time}
                    />
                  </View>
                </ScrollView>

                <View style={styles.modalFooter}>
                  <Pressable
                    onPress={() =>
                      setSelectedRequest(null)
                    }
                    accessibilityRole="button"
                    style={styles.closeDetailButton}
                  >
                    <Text
                      style={styles.closeDetailText}
                    >
                      Tutup Detail
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>


{/* ==================== MODAL LOGOUT ==================== */}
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
  <View style={styles.logoutOverlay}>
    <View style={styles.logoutCard}>
      <Text style={styles.logoutTitle}>
        Keluar dari SILAKOM?
      </Text>

      <Text style={styles.logoutDescription}>
        Apakah kamu yakin ingin keluar dari akun?
      </Text>

      <View style={styles.logoutActions}>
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
            styles.confirmButton,
            pressed && styles.pressed,
          ]}
        >
          {loggingOut ? (
            <ActivityIndicator
              size="small"
              color={C.white}
            />
          ) : (
            <Text style={styles.confirmText}>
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

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 35,
    flexGrow: 1,
  },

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
    height: 22,
    borderRadius: 5,
    backgroundColor: C.blue,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: C.heading,
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
    marginBottom: 16,
  },

  pressed: {
    opacity: 0.78,
  },

  // HERO
  hero: {
    backgroundColor: C.navy,
    borderRadius: 24,
    padding: 21,
    overflow: "hidden",
    position: "relative",
  },

  heroCircleOne: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    top: -86,
    right: -65,
    backgroundColor: "rgba(93,160,255,0.22)",
  },

  heroCircleTwo: {
    position: "absolute",
    width: 125,
    height: 125,
    borderRadius: 63,
    bottom: -76,
    left: -52,
    backgroundColor: "rgba(55,201,208,0.14)",
  },

  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 21,
  },

  heroIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.17)",
    justifyContent: "center",
    alignItems: "center",
  },

  heroTitle: {
    color: C.white,
    fontSize: 25,
    fontWeight: "900",
    lineHeight: 33,
    letterSpacing: -0.8,
  },

  heroDescription: {
    color: "#D4E3FF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 10,
    marginBottom: 20,
  },

  heroAction: {
    minHeight: 49,
    backgroundColor: C.white,
    borderRadius: 14,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  heroActionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },

  heroActionText: {
    fontSize: 12,
    fontWeight: "800",
    color: C.navy,
  },

  heroActionRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  heroActionCount: {
    color: C.amber,
    fontWeight: "800",
    fontSize: 11,
  },

  // STATISTICS
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
  },

  statCard: {
    width: "47%",
    flexGrow: 1,
    minHeight: 138,
    backgroundColor: C.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.border,
    padding: 15,
  },

  statIcon: {
    width: 41,
    height: 41,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  statValue: {
    fontSize: 25,
    fontWeight: "900",
    color: C.heading,
    letterSpacing: -0.7,
  },

  statTitle: {
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 16,
    marginTop: 5,
    color: C.body,
  },

  // MENU
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
  },

  menuCard: {
    width: "47%",
    flexGrow: 1,
    minHeight: 156,
    backgroundColor: C.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.border,
    padding: 15,
    position: "relative",
  },

  menuIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 11,
  },

  menuTitle: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19,
  },

  menuDescription: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
    paddingRight: 15,
  },

  menuArrow: {
    position: "absolute",
    right: 13,
    bottom: 13,
  },

  // REQUEST SECTION
  requestSectionTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },

  requestHeading: {
    flex: 1,
    minWidth: 0,
  },

  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingTop: 4,
  },

  seeAllText: {
    fontSize: 11,
    color: C.blue,
    fontWeight: "800",
  },

  requestCard: {
    backgroundColor: C.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.border,
    padding: 15,
    marginBottom: 12,
  },

  requestTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  requestLabIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#E8EFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  requestMain: {
    flex: 1,
    minWidth: 0,
  },

  requestLab: {
    fontSize: 14,
    fontWeight: "800",
    color: C.heading,
    lineHeight: 19,
  },

  requestId: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },

  statusPill: {
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },

  statusPillText: {
    fontSize: 10,
    fontWeight: "800",
  },

  requestDivider: {
    height: 1,
    backgroundColor: "#EDF1F7",
    marginVertical: 15,
  },

  requestMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 11,
  },

  requestMetaText: {
    flex: 1,
    color: C.body,
    fontSize: 12,
    lineHeight: 18,
  },

  detailButton: {
    minHeight: 45,
    marginTop: 5,
    borderRadius: 12,
    backgroundColor: "#E8EFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  detailButtonText: {
    fontSize: 12,
    fontWeight: "800",
    color: C.blue,
  },

  // EMPTY
  emptyCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 25,
    alignItems: "center",
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: C.heading,
    textAlign: "center",
  },

  emptyDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: C.muted,
    textAlign: "center",
    marginTop: 8,
  },

  // LOADING AND ERROR
  loading: {
    minHeight: 330,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    fontSize: 12,
    color: C.muted,
    marginTop: 13,
  },

  errorCard: {
    backgroundColor: C.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 25,
    alignItems: "center",
    marginTop: 10,
  },

  errorIcon: {
    width: 61,
    height: 61,
    borderRadius: 18,
    backgroundColor: "#FFE8E8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  errorTitle: {
    color: C.heading,
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
  },

  errorText: {
    color: C.red,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 9,
    marginBottom: 18,
  },

  retryButton: {
    minHeight: 45,
    backgroundColor: C.blue,
    paddingHorizontal: 22,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  retryText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },

  // MODAL DETAIL
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(14,29,62,0.56)",
  },

  detailModal: {
    width: "100%",
    maxWidth: 560,
    maxHeight: "85%",
    alignSelf: "center",
    backgroundColor: C.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingTop: 12,
    overflow: "hidden",
  },

  modalHandle: {
    width: 43,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#D2DBEA",
    alignSelf: "center",
    marginBottom: 14,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 19,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  modalTitle: {
    color: C.heading,
    fontSize: 19,
    fontWeight: "800",
  },

  modalSubtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },

  modalCloseIcon: {
    width: 41,
    height: 41,
    backgroundColor: "#E8EFFF",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  modalScrollContent: {
    paddingHorizontal: 17,
    paddingTop: 17,
    paddingBottom: 20,
  },

  detailHero: {
    backgroundColor: C.navy,
    borderRadius: 20,
    padding: 18,
  },

  detailHeroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  detailLabIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.17)",
    alignItems: "center",
    justifyContent: "center",
  },

  detailLabTitle: {
    color: C.white,
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 23,
  },

  detailLabId: {
    color: "#C8DCFF",
    fontSize: 11,
    marginTop: 5,
  },

  detailStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderRadius: 14,
    padding: 13,
    marginTop: 13,
  },

  detailStatusText: {
    fontSize: 12,
    fontWeight: "800",
    flex: 1,
  },

  detailSectionTitle: {
    color: C.heading,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 24,
    marginBottom: 13,
  },

  detailInfoCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    paddingHorizontal: 15,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    gap: 12,
  },

  detailRowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#E8EFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  detailRowContent: {
    flex: 1,
  },

  detailRowLabel: {
    color: C.muted,
    fontSize: 11,
    marginBottom: 4,
  },

  detailRowValue: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },

  divider: {
    height: 1,
    backgroundColor: "#EDF1F7",
  },

  modalFooter: {
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 17,
    paddingTop: 12,
    paddingBottom:
      Platform.OS === "ios" ? 26 : 16,
  },

  closeDetailButton: {
    backgroundColor: C.blue,
    minHeight: 49,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  closeDetailText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "800",
  },


// ==================== LOGOUT MODAL ====================

logoutOverlay: {
  flex: 1,
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "rgba(14, 29, 62, 0.50)",
  paddingHorizontal: 24,
},

logoutCard: {
  width: "100%",
  maxWidth: 360,
  backgroundColor: C.white,
  borderRadius: 18,
  paddingHorizontal: 20,
  paddingTop: 24,
  paddingBottom: 20,
  alignItems: "center",
},

logoutTitle: {
  color: C.heading,
  fontSize: 17,
  fontWeight: "800",
  textAlign: "center",
},

logoutDescription: {
  color: C.muted,
  fontSize: 12,
  lineHeight: 19,
  textAlign: "center",
  marginTop: 9,
  marginBottom: 22,
},

logoutActions: {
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

confirmButton: {
  flex: 1,
  minHeight: 43,
  borderRadius: 11,
  backgroundColor: C.blue,
  alignItems: "center",
  justifyContent: "center",
},

confirmText: {
  color: C.white,
  fontWeight: "800",
  fontSize: 12,
},
});
