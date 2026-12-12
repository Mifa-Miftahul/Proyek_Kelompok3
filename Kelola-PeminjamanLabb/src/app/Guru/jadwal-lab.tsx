
import React, {
  useCallback,
  useEffect,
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
  useWindowDimensions,
} from "react-native";
import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { useRouter } from "expo-router";

import LabSelector from "../../components/Organisms/LabSelector";
import ScheduleList from "../../components/Organisms/ScheduleList";
import BottomNavigation from "../../components/Organisms/BottomNavigation";
import { supabase } from "../../lib/supabase";

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#17A6A4",
  amber: "#D48918",
  background: "#F0F4FC",
  white: "#FFFFFF",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
};

type LabIcon = "monitor" | "lan" | "access-point";
type LabStatus = "Berlangsung" | "Terjadwal";

type Laboratory = {
  id: string;
  name: string;
  location: string;
  room: string;
  capacity: number;
  icon: LabIcon;
  description: string;
};

type LabSchedule = {
  id: string;
  day: string;
  date: string;
  time: string;
  subject: string;
  teacher: string;
  className: string;
  status: LabStatus;
};

const DAYS = [
  "Semua",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
];

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const ROUTES: Record<string, string> = {
  Dashboard: "/Guru/dashboard",
  JadwalLab: "/Guru/jadwal-lab",
  DaftarLab: "/Guru/daftar-lab",
  BuatPeminjaman: "/Guru/peminjaman",
};

type StatCardProps = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  value: number;
  label: string;
  background: string;
  iconBackground: string;
  foreground: string;
};

function StatCard({
  icon,
  value,
  label,
  background,
  iconBackground,
  foreground,
}: StatCardProps) {
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: background },
      ]}
    >
      <View
        style={[
          styles.statIcon,
          { backgroundColor: iconBackground },
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={foreground}
        />
      </View>

      <Text style={styles.statNumber}>
        {value}
      </Text>

      <Text style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );
}

export default function JadwalLabScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 700;

  const [laboratories, setLaboratories] = useState<
    Laboratory[]
  >([]);

  const [selectedLab, setSelectedLab] =
    useState<Laboratory | null>(null);

  const [labSchedules, setLabSchedules] = useState<
    Record<string, LabSchedule[]>
  >({});

  const [selectedDay, setSelectedDay] =
    useState("Semua");

  const [loadingLabs, setLoadingLabs] =
    useState(true);

  const [loadingSchedules, setLoadingSchedules] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const opacity = useRef(
    new Animated.Value(0)
  ).current;

  const translateY = useRef(
    new Animated.Value(18)
  ).current;

  // Menghindari hasil request lama mengganti
  // jadwal laboratorium yang baru dipilih.
  const scheduleRequestId = useRef(0);

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [opacity, translateY]);

  const fetchLaboratories = useCallback(async () => {
    setLoadingLabs(true);

    try {
      const { data, error } = await supabase
        .from("laboratorium")
        .select(
          "id_lab, nama_lab, ruangan, kapasitas, icon, deskripsi"
        )
        .order("id_lab", { ascending: true });

      if (error) throw error;

      const mapped: Laboratory[] = (data ?? []).map(
        (item) => ({
          id: String(item.id_lab),
          name: item.nama_lab,
          location: "",
          room: item.ruangan,
          capacity: item.kapasitas,
          icon: (
            ["monitor", "lan", "access-point"].includes(
              item.icon
            )
              ? item.icon
              : "monitor"
          ) as LabIcon,
          description: item.deskripsi ?? "",
        })
      );

      setLaboratories(mapped);

      setSelectedLab((previous) => {
        if (!mapped.length) return null;

        return (
          mapped.find(
            (lab) => lab.id === previous?.id
          ) ?? mapped[0]
        );
      });

      setErrorMessage("");
    } catch (error) {
      console.error(
        "Gagal mengambil laboratorium:",
        error
      );

      setErrorMessage(
        "Data laboratorium gagal dimuat. Tarik ke bawah untuk mencoba lagi."
      );
    } finally {
      setLoadingLabs(false);
    }
  }, []);

  const fetchSchedules = useCallback(
    async (lab: Laboratory) => {
      const requestId = ++scheduleRequestId.current;
      setLoadingSchedules(true);

      try {
        const labId = Number(lab.id);

        if (!Number.isFinite(labId)) {
          throw new Error("ID laboratorium tidak valid.");
        }

        // Ambil jadwal reguler dari jadwal_lab.
        const {
          data: scheduleData,
          error: scheduleError,
        } = await supabase
          .from("jadwal_lab")
          .select(`
            id_jadwal,
            id_lab,
            hari,
            tanggal,
            jam_mulai,
            jam_selesai,
            mata_pelajaran,
            nama_guru,
            kelas,
            status
          `)
          .eq("id_lab", labId)
          .order("tanggal", { ascending: true })
          .order("jam_mulai", { ascending: true });

        if (scheduleError) throw scheduleError;

        // Ambil peminjaman yang sudah disetujui melalui RPC.
        const {
          data: approvedData,
          error: approvedError,
        } = await supabase.rpc("get_jadwal_lab_guru", {
          p_id_lab: labId,
        });

        if (approvedError) throw approvedError;

        if (requestId !== scheduleRequestId.current) {
          return;
        }

        const formatTime = (time: string) =>
          String(time).slice(0, 5).replace(":", ".");

        const getDateParts = (dateValue: string) => {
          const [year, month, day] = String(dateValue).split("-");
          return { year, month, day };
        };

        const formatDate = (dateValue: string) => {
          const { year, month, day } = getDateParts(dateValue);

          return (
            `${Number(day)} ` +
            `${MONTHS[Number(month) - 1]} ` +
            `${year}`
          );
        };

        const getDayName = (dateValue: string) => {
          const { year, month, day } = getDateParts(dateValue);
          const date = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
          );

          return [
            "Minggu",
            "Senin",
            "Selasa",
            "Rabu",
            "Kamis",
            "Jumat",
            "Sabtu",
          ][date.getDay()];
        };

        type ApprovedBooking = {
          id_peminjaman: number;
          id_lab: number;
          tanggal: string;
          jam_mulai: string;
          jam_selesai: string;
          mata_pelajaran: string;
          nama_guru: string;
          kelas: string;
          status: string;
        };

        const regularRows = scheduleData ?? [];
        const approvedRows: ApprovedBooking[] =
          (approvedData ?? []) as ApprovedBooking[];

        const regularMapped: LabSchedule[] = regularRows.map(
          (item) => ({
            id: String(item.id_jadwal),
            day: item.hari,
            date: formatDate(String(item.tanggal)),
            time:
              `${formatTime(item.jam_mulai)} - ` +
              `${formatTime(item.jam_selesai)}`,
            subject: item.mata_pelajaran,
            teacher: item.nama_guru,
            className: item.kelas,
            status: item.status as LabStatus,
          })
        );

        // Hindari duplikasi jika jadwal yang sama sudah tercatat
        // di jadwal_lab dan peminjaman.
        const makeKey = (
          date: string,
          start: string,
          end: string,
          subject: string,
          teacher: string,
          className: string
        ) =>
          [
            date,
            String(start).slice(0, 5),
            String(end).slice(0, 5),
            subject,
            teacher,
            className,
          ].join("|");

        const regularKeys = new Set(
          regularRows.map((item) =>
            makeKey(
              String(item.tanggal),
              String(item.jam_mulai),
              String(item.jam_selesai),
              item.mata_pelajaran,
              item.nama_guru,
              item.kelas
            )
          )
        );

        const approvedMapped: LabSchedule[] = approvedRows
          .filter((item) => {
            const key = makeKey(
              String(item.tanggal),
              String(item.jam_mulai),
              String(item.jam_selesai),
              item.mata_pelajaran,
              item.nama_guru,
              item.kelas
            );

            return !regularKeys.has(key);
          })
          .map((item) => ({
            id: `peminjaman-${item.id_peminjaman}`,
            day: getDayName(String(item.tanggal)),
            date: formatDate(String(item.tanggal)),
            time:
              `${formatTime(item.jam_mulai)} - ` +
              `${formatTime(item.jam_selesai)}`,
            subject: item.mata_pelajaran,
            teacher: item.nama_guru,
            className: item.kelas,
            status: "Terjadwal",
          }));

        const mapped = [
          ...regularMapped,
          ...approvedMapped,
        ].sort((a, b) => {
          const toSortableDate = (value: string) => {
            const [day, monthName, year] = value.split(" ");
            const month = MONTHS.indexOf(monthName) + 1;

            return (
              `${year}-${String(month).padStart(2, "0")}-` +
              `${day.padStart(2, "0")}`
            );
          };

          const dateCompare = toSortableDate(a.date).localeCompare(
            toSortableDate(b.date)
          );

          if (dateCompare !== 0) return dateCompare;

          return a.time.localeCompare(b.time);
        });

        setLabSchedules((previous) => ({
          ...previous,
          [lab.id]: mapped,
        }));

        setErrorMessage("");
      } catch (error) {
        if (requestId !== scheduleRequestId.current) {
          return;
        }

        console.error("Gagal mengambil jadwal:", error);

        setErrorMessage(
          "Jadwal laboratorium gagal dimuat. Coba tarik ke bawah untuk memperbarui."
        );
      } finally {
        if (requestId === scheduleRequestId.current) {
          setLoadingSchedules(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    fetchLaboratories();
  }, [fetchLaboratories]);

  useEffect(() => {
    if (!selectedLab) {
      scheduleRequestId.current += 1;
      setLoadingSchedules(false);
      return;
    }

    fetchSchedules(selectedLab);
  }, [selectedLab, fetchSchedules]);

  const refresh = async () => {
    if (refreshing) return;

    setRefreshing(true);

    try {
      // Jadwal akan ikut dimuat ulang ketika lab
      // dipilih atau setelah daftar lab diperbarui.
      await fetchLaboratories();

      if (selectedLab) {
        await fetchSchedules(selectedLab);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const currentSchedules = selectedLab
    ? labSchedules[selectedLab.id] ?? []
    : [];

  const filteredSchedules =
    selectedDay === "Semua"
      ? currentSchedules
      : currentSchedules.filter(
          (schedule) =>
            schedule.day === selectedDay
        );

  const ongoingCount = filteredSchedules.filter(
    (schedule) =>
      schedule.status === "Berlangsung"
  ).length;

  const navigateTo = (route: string) => {
    const path = ROUTES[route];
    if (!path) return;

    if (route === "JadwalLab") return;

    router.push(path as never);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
      />

      <View
        style={[
          styles.page,
          wide && styles.pageWide,
        ]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            style={({ pressed }) => [
              styles.backButton,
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
            <Text style={styles.headerTitle}>
              Jadwal Laboratorium
            </Text>

            <Text style={styles.headerSubtitle}>
              SILAKOM · Dashboard Guru
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons
              name="calendar-outline"
              size={22}
              color={C.blue}
            />
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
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
          <Animated.View
            style={{
              opacity,
              transform: [{ translateY }],
            }}
          >
            {/* FEATURED HERO */}
            <View style={styles.hero}>
              <View style={styles.heroCircleOne} />
              <View style={styles.heroCircleTwo} />

              <View style={styles.heroTop}>
                <View style={styles.heroIcon}>
                  <MaterialCommunityIcons
                    name="calendar-month"
                    size={26}
                    color={C.white}
                  />
                </View>

                <Ionicons
                  name="sparkles-outline"
                  size={23}
                  color="#A9DFF5"
                />
              </View>

              <Text style={styles.heroTitle}>
                Semua jadwal,
                {"\n"}
                satu tempat.
              </Text>

              <Text style={styles.heroDescription}>
                Temukan jadwal penggunaan laboratorium
                berdasarkan ruangan dan hari praktikum.
              </Text>

              <View style={styles.heroAccent}>
                <View style={styles.heroAccentBlue} />
                <View style={styles.heroAccentCyan} />
              </View>
            </View>

            {/* STATS */}
            <View style={styles.statsRow}>
              <StatCard
                icon="business-outline"
                value={laboratories.length}
                label="Laboratorium"
                background="#E7EEFF"
                iconBackground="#CFDDFF"
                foreground="#2859D8"
              />

              <StatCard
                icon="calendar-outline"
                value={currentSchedules.length}
                label="Total Jadwal"
                background="#E1F7F3"
                iconBackground="#C2EEE7"
                foreground="#0F9488"
              />

              <StatCard
                icon="time-outline"
                value={ongoingCount}
                label="Berlangsung"
                background="#FFF3DF"
                iconBackground="#FFE6BA"
                foreground="#B97710"
              />
            </View>

            {!!errorMessage && (
              <View style={styles.errorCard}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color="#B91C1C"
                />

                <Text style={styles.errorText}>
                  {errorMessage}
                </Text>
              </View>
            )}

            {/* PILIH LAB */}
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <View style={styles.sectionAccent} />
                <Text style={styles.sectionTitle}>
                  Pilih Laboratorium
                </Text>
              </View>

              <Text style={styles.sectionDescription}>
                Tentukan laboratorium untuk melihat
                jadwal penggunaannya.
              </Text>

              {loadingLabs ? (
                <View style={styles.loadingCard}>
                  <ActivityIndicator
                    color={C.blue}
                  />
                  <Text style={styles.loadingText}>
                    Memuat laboratorium...
                  </Text>
                </View>
              ) : selectedLab ? (
                <LabSelector
                  laboratories={laboratories}
                  selectedLabId={selectedLab.id}
                  onSelectLab={(lab) => {
                    setSelectedLab(lab);
                    setSelectedDay("Semua");
                  }}
                />
              ) : (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name="business-outline"
                    size={27}
                    color={C.blue}
                  />

                  <Text style={styles.emptyTitle}>
                    Belum ada laboratorium
                  </Text>

                  <Text style={styles.emptyDescription}>
                    Laboratorium yang tersedia akan
                    ditampilkan di sini.
                  </Text>
                </View>
              )}
            </View>

            {/* JADWAL */}
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <View
                  style={[
                    styles.sectionAccent,
                    { backgroundColor: C.cyan },
                  ]}
                />
                <Text style={styles.sectionTitle}>
                  Jadwal Penggunaan
                </Text>
              </View>

              <Text style={styles.sectionDescription}>
                {selectedLab
                  ? `${selectedLab.name} · ${selectedLab.room}`
                  : "Pilih laboratorium terlebih dahulu."}
              </Text>

              <View style={styles.scheduleInfoRow}>
                <View style={styles.scheduleCount}>
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={C.blue}
                  />

                  <Text style={styles.scheduleCountText}>
                    {filteredSchedules.length} jadwal
                  </Text>
                </View>

                <Text style={styles.filterHint}>
                  Filter berdasarkan hari
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dayFilters}
              >
                {DAYS.map((day) => {
                  const active = selectedDay === day;

                  return (
                    <Pressable
                      key={day}
                      onPress={() => setSelectedDay(day)}
                      accessibilityRole="button"
                      accessibilityState={{
                        selected: active,
                      }}
                      style={({ pressed }) => [
                        styles.dayButton,
                        active && styles.dayButtonActive,
                        pressed && styles.dayPressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          active && styles.dayTextActive,
                        ]}
                      >
                        {day}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {loadingSchedules ? (
                <View style={styles.loadingCard}>
                  <ActivityIndicator
                    color={C.blue}
                  />

                  <Text style={styles.loadingText}>
                    Memuat jadwal laboratorium...
                  </Text>
                </View>
              ) : selectedLab ? (
                <ScheduleList
                  schedules={filteredSchedules}
                  selectedDay={selectedDay}
                />
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyTitle}>
                    Jadwal belum tersedia
                  </Text>

                  <Text style={styles.emptyDescription}>
                    Pilih laboratorium untuk menampilkan
                    jadwal praktikum.
                  </Text>
                </View>
              )}
            </View>

            {/* INFORMASI */}
            <View style={styles.infoCard}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="information-circle-outline"
                  size={23}
                  color={C.blue}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>
                  Informasi Jadwal
                </Text>

                <Text style={styles.infoDescription}>
                  Jadwal ditampilkan berdasarkan
                  laboratorium dan hari yang dipilih.
                  Hubungi laboran jika terdapat perubahan
                  jadwal praktikum.
                </Text>
              </View>
            </View>
          </Animated.View>
        </ScrollView>

        <BottomNavigation
          activeRoute="JadwalLab"
          onNavigate={navigateTo}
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

  page: {
    flex: 1,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: C.background,
  },

  pageWide: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: C.border,
  },

  header: {
    backgroundColor: C.white,
    paddingHorizontal: 18,
    paddingVertical: 17,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    gap: 11,
  },

  backButton: {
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

  headerIcon: {
    width: 41,
    height: 41,
    borderRadius: 13,
    backgroundColor: "#F0F4FF",
    justifyContent: "center",
    alignItems: "center",
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 34,
  },

  // HERO
  hero: {
    backgroundColor: C.navy,
    borderRadius: 25,
    padding: 22,
    overflow: "hidden",
    position: "relative",
  },

  heroCircleOne: {
    position: "absolute",
    width: 185,
    height: 185,
    borderRadius: 100,
    right: -80,
    top: -75,
    backgroundColor: "rgba(80,155,255,0.22)",
  },

  heroCircleTwo: {
    position: "absolute",
    width: 125,
    height: 125,
    borderRadius: 65,
    bottom: -65,
    left: -50,
    backgroundColor: "rgba(55,201,208,0.15)",
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },

  heroTitle: {
    color: C.white,
    fontSize: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
    lineHeight: 34,
  },

  heroDescription: {
    color: "#CFDFFF",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
    maxWidth: 300,
  },

  heroAccent: {
    flexDirection: "row",
    width: 74,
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

  // STAT CARDS
  statsRow: {
    flexDirection: "row",
    gap: 9,
    marginTop: 17,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 135,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },

  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 11,
  },

  statNumber: {
    color: C.heading,
    fontSize: 25,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },

  statLabel: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "600",
    color: C.body,
    marginTop: 5,
  },

  // SECTIONS
  section: {
    marginTop: 31,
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
    borderRadius: 3,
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
    marginBottom: 17,
  },

  scheduleInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 15,
  },

  scheduleCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#E7EEFF",
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },

  scheduleCountText: {
    color: C.navy,
    fontSize: 12,
    fontWeight: "700",
  },

  filterHint: {
    color: C.muted,
    fontSize: 11,
  },

  dayFilters: {
    gap: 9,
    paddingBottom: 18,
    paddingRight: 3,
  },

  dayButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 17,
    borderRadius: 12,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
  },

  dayButtonActive: {
    backgroundColor: C.blue,
    borderColor: C.blue,
  },

  dayPressed: {
    opacity: 0.77,
    transform: [{ scale: 0.97 }],
  },

  dayText: {
    color: C.body,
    fontSize: 12,
    fontWeight: "600",
  },

  dayTextActive: {
    color: C.white,
    fontWeight: "800",
  },

  // STATES
  loadingCard: {
    minHeight: 140,
    backgroundColor: C.white,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  loadingText: {
    color: C.muted,
    fontSize: 12,
  },

  emptyCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 23,
    alignItems: "center",
    gap: 8,
  },

  emptyTitle: {
    color: C.heading,
    fontSize: 14,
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
    marginTop: 17,
    borderRadius: 14,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 13,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },

  errorText: {
    flex: 1,
    color: "#B91C1C",
    fontSize: 12,
    lineHeight: 19,
  },

  // INFORMASI
  infoCard: {
    backgroundColor: "#E7EEFF",
    borderRadius: 19,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    marginTop: 30,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#D2DFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    color: C.navy,
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 6,
  },

  infoDescription: {
    color: C.body,
    fontSize: 11,
    lineHeight: 18,
  },

  pressed: {
    opacity: 0.7,
  },
});
