
import React, {
  useCallback,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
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

import BottomNavigation from "../../components/Organisms/BottomNavigation";
import { supabase } from "../../lib/supabase";

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  amber: "#DB8423",
  background: "#F0F4FC",
  white: "#FFFFFF",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
  green: "#168452",
  greenSoft: "#E1F7EB",
  red: "#CE4653",
  redSoft: "#FFE8E8",
};

type LabStatus = "Available" | "Occupied";

type Device = {
  nama: string;
  jumlah: number;
};

type LabIcon =
  React.ComponentProps<typeof MaterialCommunityIcons>["name"];

type Lab = {
  id: string;
  name: string;
  location: string;
  room: string;
  icon: LabIcon;
  description: string;
  laboran: string;
  perangkat: Device[];
  status: LabStatus;
};

type LabDatabase = {
  id_lab: number;
  nama_lab: string;
  ruangan: string;
  icon: string;
  deskripsi: string | null;
  laboran: string;
  status: string;
  perangkat: {
    id_perangkat: number;
    nama_perangkat: string;
    jumlah: number;
  }[];
};

type NavigationRoute =
  | "Dashboard"
  | "JadwalLab"
  | "DaftarLab"
  | "BuatPeminjaman";

const ROUTES: Record<NavigationRoute, string> = {
  Dashboard: "/Guru/dashboard",
  JadwalLab: "/Guru/jadwal-lab",
  DaftarLab: "/Guru/daftar-lab",
  BuatPeminjaman: "/Guru/peminjaman",
};

const ICON_OPTIONS: LabIcon[] = [
  "monitor",
  "lan",
  "access-point",
  "desktop-classic",
  "laptop",
  "router-wireless",
  "server",
  "monitor",
  "school-outline",
];

const LAB_ACCENTS = [
  {
    tint: "#E8EFFF",
    foreground: "#2859D8",
    line: "#2859D8",
  },
  {
    tint: "#E1F7F3",
    foreground: "#0F9488",
    line: "#0F9488",
  },
  {
    tint: "#FFF0E1",
    foreground: "#DB8423",
    line: "#DB8423",
  },
  {
    tint: "#F0E9FF",
    foreground: "#8657C9",
    line: "#8657C9",
  },
];

function getDeviceIcon(name: string): LabIcon {
  switch (name.trim().toLowerCase()) {
    case "komputer":
      return "desktop-classic";
    case "proyektor":
      return "projector";
    case "router":
      return "router-wireless";
    case "switch":
      return "lan";
    case "access point":
      return "access-point";
    default:
      return "devices";
  }
}

function getTotalDevices(lab: Lab) {
  return lab.perangkat.reduce(
    (total, item) => total + item.jumlah,
    0
  );
}

type LabListCardProps = {
  lab: Lab;
  index: number;
  onPress: () => void;
};

function LabListCard({
  lab,
  index,
  onPress,
}: LabListCardProps) {
  const accent =
    LAB_ACCENTS[index % LAB_ACCENTS.length];

  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const animate = (value: number) => {
    Animated.timing(scale, {
      toValue: value,
      duration: 130,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const available = lab.status === "Available";

  return (
    <Animated.View
      style={{
        transform: [{ scale }],
      }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => animate(0.98)}
        onPressOut={() => animate(1)}
        accessibilityRole="button"
        accessibilityLabel={`Lihat detail ${lab.name}`}
        style={({ pressed }) => [
          styles.labCard,
          pressed && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.labAccent,
            { backgroundColor: accent.line },
          ]}
        />

        <View style={styles.labCardTop}>
          <View
            style={[
              styles.labIcon,
              { backgroundColor: accent.tint },
            ]}
          >
            <MaterialCommunityIcons
              name={lab.icon}
              size={27}
              color={accent.foreground}
            />
          </View>

          <View style={styles.labCardContent}>
            <Text
              style={styles.labName}
              numberOfLines={2}
            >
              {lab.name}
            </Text>

            <Text
              style={styles.labRoom}
              numberOfLines={2}
            >
              {lab.room}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={19}
            color={C.muted}
          />
        </View>

        {!!lab.description && (
          <Text
            style={styles.labDescription}
            numberOfLines={2}
          >
            {lab.description}
          </Text>
        )}

        <View style={styles.labCardFooter}>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: available
                  ? C.greenSoft
                  : C.redSoft,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: available
                    ? C.green
                    : C.red,
                },
              ]}
            />

            <Text
              style={[
                styles.statusPillText,
                {
                  color: available
                    ? C.green
                    : C.red,
                },
              ]}
            >
              {available ? "Tersedia" : "Digunakan"}
            </Text>
          </View>

          <View style={styles.deviceSummary}>
            <Ionicons
              name="hardware-chip-outline"
              size={15}
              color={C.muted}
            />

            <Text style={styles.deviceSummaryText}>
              {getTotalDevices(lab)} perangkat
            </Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

type DetailRowProps = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
  last?: boolean;
};

function DetailRow({
  icon,
  label,
  value,
  last = false,
}: DetailRowProps) {
  return (
    <View
      style={[
        styles.detailRow,
        !last && styles.detailRowDivider,
      ]}
    >
      <View style={styles.detailRowIcon}>
        <Ionicons
          name={icon}
          size={19}
          color={C.blue}
        />
      </View>

      <View style={styles.detailRowText}>
        <Text style={styles.detailRowLabel}>
          {label}
        </Text>

        <Text style={styles.detailRowValue}>
          {value || "Belum tersedia"}
        </Text>
      </View>
    </View>
  );
}

export default function DaftarLabScreen() {
  const router = useRouter();

  const [labs, setLabs] = useState<Lab[]>([]);
  const [selectedLabId, setSelectedLabId] =
    useState<string | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const opacity = useRef(
    new Animated.Value(1)
  ).current;

  const translateY = useRef(
    new Animated.Value(0)
  ).current;

  const selectedLab =
    labs.find((lab) => lab.id === selectedLabId) ??
    null;

  const availableCount = labs.filter(
    (lab) => lab.status === "Available"
  ).length;

  const fetchLabs = useCallback(
    async (showLoading = true) => {
      if (showLoading) {
        setIsLoading(true);
      }

      try {
        const { data, error } = await supabase
          .from("laboratorium")
          .select(`
            id_lab,
            nama_lab,
            ruangan,
            icon,
            deskripsi,
            laboran,
            status,
            perangkat (
              id_perangkat,
              nama_perangkat,
              jumlah
            )
          `)
          .order("id_lab", {
            ascending: true,
          });

        if (error) throw error;

        const mappedLabs: Lab[] = (
          (data ?? []) as unknown as LabDatabase[]
        ).map((item) => ({
          id: String(item.id_lab),
          name: item.nama_lab,
          location: "",
          room: item.ruangan,
          icon: ICON_OPTIONS.includes(
            item.icon as LabIcon
          )
            ? (item.icon as LabIcon)
            : "monitor",
          description: item.deskripsi ?? "",
          laboran: item.laboran,
          perangkat: (item.perangkat ?? []).map(
            (device) => ({
              nama: device.nama_perangkat,
              jumlah: device.jumlah,
            })
          ),
          status:
            item.status === "Tersedia"
              ? "Available"
              : "Occupied",
        }));

        setLabs(mappedLabs);

        setSelectedLabId((previous) =>
          mappedLabs.some(
            (lab) => lab.id === previous
          )
            ? previous
            : null
        );

        setErrorMessage("");
      } catch (error) {
        console.error(
          "Gagal mengambil laboratorium:",
          error
        );

        setErrorMessage(
          "Gagal memuat data laboratorium. Silakan coba lagi."
        );
      } finally {
        setIsLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      fetchLabs();
    }, [fetchLabs])
  );

  const refresh = () => {
    setRefreshing(true);
    fetchLabs(false);
  };

  const animateContent = () => {
    opacity.setValue(0);
    translateY.setValue(12);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 330,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 330,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const openLab = (id: string) => {
    setSelectedLabId(id);
    animateContent();
  };

  const closeLab = () => {
    setSelectedLabId(null);
    animateContent();
  };

  const handleNavigate = (
    route: NavigationRoute
  ) => {
    if (route === "DaftarLab") {
      closeLab();
      return;
    }

    router.replace(ROUTES[route] as never);
  };

  const handleBack = () => {
    if (selectedLabId) {
      closeLab();
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
      />

      <View style={styles.screen}>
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
              {selectedLab
                ? "Detail Laboratorium"
                : "Daftar Laboratorium"}
            </Text>

            <Text
              style={styles.headerSubtitle}
              numberOfLines={1}
            >
              SILAKOM · Dashboard Guru
            </Text>
          </View>

          <View style={styles.headerButton}>
            <MaterialCommunityIcons
              name="monitor-multiple"
              size={22}
              color={C.blue}
            />
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={C.blue}
              colors={[C.blue]}
            />
          }
        >
          {isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator
                size="large"
                color={C.blue}
              />

              <Text style={styles.loadingText}>
                Memuat data laboratorium...
              </Text>
            </View>
          ) : (
            <Animated.View
              style={{
                opacity,
                transform: [{ translateY }],
              }}

            >
              {!!errorMessage && (
                <View style={styles.errorCard}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={21}
                    color="#B91C1C"
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.errorText}>
                      {errorMessage}
                    </Text>

                    <Pressable
                      onPress={() => fetchLabs()}
                    >
                      <Text style={styles.retryText}>
                        Coba lagi
                      </Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {!selectedLab ? (
                <>
                  {/* OVERVIEW */}
                  <View style={styles.hero}>
                    <View style={styles.heroCircle} />

                    <View style={styles.heroTop}>
                      <View style={styles.heroIcon}>
                        <MaterialCommunityIcons
                          name="monitor-multiple"
                          size={25}
                          color="#FFFFFF"
                        />
                      </View>

                      <Ionicons
                        name="grid-outline"
                        size={22}
                        color="#A9C5FF"
                      />
                    </View>

                    <Text style={styles.heroTitle}>
                      Jelajahi fasilitas
                      {"\n"}
                      laboratorium.
                    </Text>

                    <Text style={styles.heroDescription}>
                      Lihat informasi ruangan, status,
                      penanggung jawab, dan perangkat
                      laboratorium.
                    </Text>

                    <View style={styles.heroMetrics}>
                      <View style={styles.heroMetric}>
                        <Text style={styles.heroMetricValue}>
                          {labs.length}
                        </Text>

                        <Text style={styles.heroMetricLabel}>
                          Total lab
                        </Text>
                      </View>

                      <View style={styles.heroMetricDivider} />

                      <View style={styles.heroMetric}>
                        <Text style={styles.heroMetricValue}>
                          {availableCount}
                        </Text>

                        <Text style={styles.heroMetricLabel}>
                          Tersedia
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* LAB LIST */}
                  <View style={styles.section}>
                    <View style={styles.sectionHeading}>
                      <View style={styles.sectionAccent} />

                      <Text style={styles.sectionTitle}>
                        Pilih Laboratorium
                      </Text>
                    </View>

                    <Text style={styles.sectionDescription}>
                      Ketuk laboratorium untuk melihat
                      informasi lengkap.
                    </Text>

                    {labs.length > 0 ? (
                      <View style={styles.labList}>
                        {labs.map((lab, index) => (
                          <LabListCard
                            key={lab.id}
                            lab={lab}
                            index={index}
                            onPress={() =>
                              openLab(lab.id)
                            }
                          />
                        ))}
                      </View>
                    ) : (
                      <View style={styles.emptyState}>
                        <View style={styles.emptyIcon}>
                          <MaterialCommunityIcons
                            name="monitor-off"
                            size={29}
                            color={C.blue}
                          />
                        </View>

                        <Text style={styles.emptyTitle}>
                          Belum ada laboratorium
                        </Text>

                        <Text style={styles.emptyDescription}>
                          Data laboratorium yang dapat
                          diakses akan tampil di sini.
                        </Text>
                      </View>
                    )}
                  </View>
                </>
              ) : (
                <>
                  {/* DETAIL HERO */}
                  <View style={styles.detailHero}>
                    <View style={styles.detailHeroCircle} />

                    <View style={styles.detailHeroIcon}>
                      <MaterialCommunityIcons
                        name={selectedLab.icon}
                        size={29}
                        color="#FFFFFF"
                      />
                    </View>

                    <Text style={styles.detailHeroName}>
                      {selectedLab.name}
                    </Text>

                    <View style={styles.heroRoomRow}>
                      <Ionicons
                        name="location-outline"
                        size={16}
                        color="#C8DBFF"
                      />

                      <Text style={styles.heroRoomText}>
                        {selectedLab.room}
                      </Text>
                    </View>

                    {!!selectedLab.description && (
                      <Text style={styles.detailHeroDescription}>
                        {selectedLab.description}
                      </Text>
                    )}
                  </View>

                  {/* STATUS */}
                  <View
                    style={[
                      styles.statusPanel,
                      {
                        backgroundColor:
                          selectedLab.status === "Available"
                            ? C.greenSoft
                            : C.redSoft,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusPanelIcon,
                        {
                          backgroundColor:
                            selectedLab.status === "Available"
                              ? "#C7EED7"
                              : "#FFD0D3",
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          selectedLab.status === "Available"
                            ? "checkmark-circle-outline"
                            : "time-outline"
                        }
                        size={26}
                        color={
                          selectedLab.status === "Available"
                            ? C.green
                            : C.red
                        }
                      />
                    </View>

                    <View style={styles.statusPanelBody}>
                      <Text style={styles.statusPanelLabel}>
                        Status Laboratorium
                      </Text>

                      <Text
                        style={[
                          styles.statusPanelTitle,
                          {
                            color:
                              selectedLab.status ===
                              "Available"
                                ? C.green
                                : C.red,
                          },
                        ]}
                      >
                        {selectedLab.status === "Available"
                          ? "Tersedia"
                          : "Digunakan"}
                      </Text>

                      <Text style={styles.statusPanelDescription}>
                        {selectedLab.status === "Available"
                          ? "Laboratorium sedang tidak digunakan."
                          : "Laboratorium sedang digunakan untuk kegiatan."}
                      </Text>
                    </View>
                  </View>

                  {/* DEVICE STATS */}
                  <View style={styles.statsRow}>
                    <View
                      style={[
                        styles.statCard,
                        { backgroundColor: "#E7EEFF" },
                      ]}
                    >
                      <View
                        style={[
                          styles.statIcon,
                          { backgroundColor: "#D2DFFF" },
                        ]}
                      >
                        <Ionicons
                          name="hardware-chip-outline"
                          size={22}
                          color={C.blue}
                        />
                      </View>

                      <Text style={styles.statNumber}>
                        {getTotalDevices(selectedLab)}
                      </Text>

                      <Text style={styles.statLabel}>
                        Total Perangkat
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statCard,
                        { backgroundColor: "#E1F7F3" },
                      ]}
                    >
                      <View
                        style={[
                          styles.statIcon,
                          { backgroundColor: "#C2EEE7" },
                        ]}
                      >
                        <Ionicons
                          name="layers-outline"
                          size={22}
                          color={C.cyan}
                        />
                      </View>

                      <Text style={styles.statNumber}>
                        {selectedLab.perangkat.length}
                      </Text>

                      <Text style={styles.statLabel}>
                        Jenis Perangkat
                      </Text>
                    </View>
                  </View>

                  {/* LAB INFO */}
                  <View style={styles.section}>
                    <View style={styles.sectionHeading}>
                      <View style={styles.sectionAccent} />

                      <Text style={styles.sectionTitle}>
                        Informasi Laboratorium
                      </Text>
                    </View>

                    <View style={styles.infoCard}>
                      <DetailRow
                        icon="person-outline"
                        label="Laboran Penanggung Jawab"
                        value={selectedLab.laboran}
                      />

                      <DetailRow
                        icon="location-outline"
                        label="Ruang Laboratorium"
                        value={selectedLab.room}
                      />

                      <DetailRow
                        icon="checkmark-circle-outline"
                        label="Status Laboratorium"
                        value={
                          selectedLab.status === "Available"
                            ? "Tersedia"
                            : "Digunakan"
                        }
                        last
                      />
                    </View>
                  </View>

                  {/* DEVICES */}
                  <View style={styles.section}>
                    <View style={styles.sectionHeading}>
                      <View
                        style={[
                          styles.sectionAccent,
                          { backgroundColor: C.cyan },
                        ]}
                      />

                      <Text style={styles.sectionTitle}>
                        Daftar Perangkat
                      </Text>
                    </View>

                    <Text style={styles.sectionDescription}>
                      Perangkat yang terdaftar pada
                      laboratorium ini.
                    </Text>

                    <View style={styles.deviceList}>
                      {selectedLab.perangkat.length > 0 ? (
                        selectedLab.perangkat.map(
                          (device, index) => (
                            <View
                              key={`${device.nama}-${index}`}
                              style={[
                                styles.deviceRow,
                                index ===
                                  selectedLab.perangkat.length -
                                    1 &&
                                  styles.deviceRowLast,
                              ]}
                            >
                              <View style={styles.deviceIcon}>
                                <MaterialCommunityIcons
                                  name={getDeviceIcon(
                                    device.nama
                                  )}
                                  size={23}
                                  color={C.blue}
                                />
                              </View>

                              <View style={styles.deviceInfo}>
                                <Text style={styles.deviceName}>
                                  {device.nama}
                                </Text>

                                <Text style={styles.deviceCaption}>
                                  Perangkat laboratorium
                                </Text>
                              </View>

                              <Text style={styles.deviceQuantity}>
                                {device.jumlah} unit
                              </Text>
                            </View>
                          )
                        )
                      ) : (
                        <View style={styles.deviceEmpty}>
                          <Ionicons
                            name="cube-outline"
                            size={26}
                            color={C.muted}
                          />
                          <Text style={styles.deviceEmptyText}>
                            Belum ada perangkat terdaftar.
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* CHANGE LAB */}
                  <Pressable
                    onPress={closeLab}
                    accessibilityRole="button"
                    accessibilityLabel="Pilih laboratorium lain"
                    style={({ pressed }) => [
                      styles.changeButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name="swap-horizontal-outline"
                      size={20}
                      color="#FFFFFF"
                    />

                    <Text style={styles.changeButtonText}>
                      Pilih Laboratorium Lain
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={18}
                      color="#FFFFFF"
                    />
                  </Pressable>
                </>
              )}
            </Animated.View>
          )}
        </ScrollView>

        <BottomNavigation
          activeRoute="DaftarLab"
          onNavigate={(route) =>
            handleNavigate(
              route as NavigationRoute
            )
          }
        />
      </View>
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
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: C.background,
  },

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
    width: 42,
    height: 42,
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

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 35,
  },

  pressed: {
    opacity: 0.82,
  },

  // OVERVIEW HERO
  hero: {
    backgroundColor: C.navy,
    borderRadius: 25,
    padding: 21,
    overflow: "hidden",
    position: "relative",
  },

  heroCircle: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    right: -78,
    top: -83,
    backgroundColor: "rgba(93,160,255,0.2)",
  },

  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  heroIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },

  heroTitle: {
    color: C.white,
    fontSize: 25,
    fontWeight: "900",
    lineHeight: 33,
    letterSpacing: -0.8,
  },

  heroDescription: {
    color: "#D1E1FF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 10,
    maxWidth: 310,
  },

  heroMetrics: {
    marginTop: 21,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    paddingTop: 17,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
  },

  heroMetric: {
    minWidth: 74,
  },

  heroMetricValue: {
    color: C.white,
    fontSize: 25,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },

  heroMetricLabel: {
    color: "#C8DAFF",
    fontSize: 11,
    marginTop: 4,
  },

  heroMetricDivider: {
    width: 1,
    height: 38,
    backgroundColor: "rgba(255,255,255,0.22)",
  },

  // LAB LIST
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
    backgroundColor: C.blue,
    borderRadius: 4,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.4,
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
    marginBottom: 16,
  },

  labList: {
    gap: 12,
    marginTop: 17,
  },

  labCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 19,
    padding: 16,
    position: "relative",
    overflow: "hidden",
  },

  labAccent: {
    width: 4,
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
  },

  labCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  labIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  labCardContent: {
    flex: 1,
    minWidth: 0,
  },

  labName: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 21,
  },

  labRoom: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  labDescription: {
    color: C.body,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 14,
  },

  labCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    paddingTop: 14,
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#EDF1F7",
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusPillText: {
    fontSize: 11,
    fontWeight: "700",
  },

  deviceSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  deviceSummaryText: {
    color: C.muted,
    fontSize: 11,
  },

  // DETAIL HERO
  detailHero: {
    backgroundColor: C.navy,
    borderRadius: 25,
    padding: 22,
    overflow: "hidden",
    position: "relative",
  },

  detailHeroCircle: {
    position: "absolute",
    width: 180,
    height: 180,
    right: -75,
    top: -75,
    borderRadius: 100,
    backgroundColor: "rgba(93,160,255,0.2)",
  },

  detailHeroIcon: {
    width: 55,
    height: 55,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },

  detailHeroName: {
    color: C.white,
    fontSize: 24,
    fontWeight: "900",
    lineHeight: 31,
    letterSpacing: -0.7,
  },

  heroRoomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 11,
  },

  heroRoomText: {
    color: "#C8DBFF",
    fontSize: 12,
  },

  detailHeroDescription: {
    color: "#E0E9FF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 16,
  },

  // STATUS
  statusPanel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    borderRadius: 18,
    padding: 16,
    marginTop: 17,
  },

  statusPanelIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  statusPanelBody: {
    flex: 1,
  },

  statusPanelLabel: {
    color: C.body,
    fontSize: 11,
    fontWeight: "500",
  },

  statusPanelTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginTop: 3,
  },

  statusPanelDescription: {
    color: C.body,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },

  // DEVICE STATS
  statsRow: {
    flexDirection: "row",
    gap: 11,
    marginTop: 15,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    borderRadius: 19,
    padding: 16,
    minHeight: 140,
    justifyContent: "space-between",
  },

  statIcon: {
    width: 41,
    height: 41,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  statNumber: {
    color: C.heading,
    fontSize: 29,
    fontWeight: "900",
    marginTop: 12,
    fontVariant: ["tabular-nums"],
  },

  statLabel: {
    color: C.body,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 5,
  },

  // INFORMATION
  infoCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 19,
    paddingHorizontal: 16,
    marginTop: 16,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingVertical: 15,
  },

  detailRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1F7",
  },

  detailRowIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#E9EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  detailRowText: {
    flex: 1,
    minWidth: 0,
  },

  detailRowLabel: {
    color: C.muted,
    fontSize: 11,
    marginBottom: 5,
  },

  detailRowValue: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },

  // DEVICES
  deviceList: {
    backgroundColor: C.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 15,
  },

  deviceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1F7",
  },

  deviceRowLast: {
    borderBottomWidth: 0,
  },

  deviceIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#E9EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  deviceInfo: {
    flex: 1,
    minWidth: 0,
  },

  deviceName: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },

  deviceCaption: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },

  deviceQuantity: {
    color: C.blue,
    fontSize: 12,
    fontWeight: "800",
    backgroundColor: "#E7EEFF",
    borderRadius: 10,
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  deviceEmpty: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 27,
  },

  deviceEmptyText: {
    color: C.muted,
    fontSize: 12,
    textAlign: "center",
  },

  // CHANGE LAB
  changeButton: {
    minHeight: 51,
    borderRadius: 14,
    backgroundColor: C.blue,
    marginTop: 26,
    marginBottom: 10,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
  },

  changeButtonText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "800",
    flexShrink: 1,
  },

  // LOADING / EMPTY / ERROR
  loadingState: {
    minHeight: 310,
    alignItems: "center",
    justifyContent: "center",
    gap: 13,
  },

  loadingText: {
    color: C.muted,
    fontSize: 12,
  },

  emptyState: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    padding: 27,
    alignItems: "center",
    gap: 10,
    marginTop: 17,
  },

  emptyIcon: {
    width: 63,
    height: 63,
    borderRadius: 19,
    backgroundColor: "#E7EEFF",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
  },

  emptyDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
  },

  errorCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 14,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 14,
    marginBottom: 17,
  },

  errorText: {
    color: "#B91C1C",
    fontSize: 12,
    lineHeight: 18,
  },

  retryText: {
    color: "#991B1B",
    fontSize: 12,
    fontWeight: "800",
    marginTop: 9,
  },
});
