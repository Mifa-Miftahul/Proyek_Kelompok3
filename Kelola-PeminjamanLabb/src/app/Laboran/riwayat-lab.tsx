
import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";

import type {
  BookingRequest,
  BookingStatus,
} from "@/constants/bookingData";

import LaboranScreenLayout from "@/components/Organisms/LaboranScreenLayout";

import HistoryDetailModal from "@/components/Organisms/HistoryDetailModal";

import { supabase } from "@/lib/supabase";

// ==================== COLORS ====================

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  white: "#FFFFFF",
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

type HistoryFilter =
  | "Semua"
  | BookingStatus;

type Joined<T> = T | T[] | null;

type BookingRow = {
  id_peminjaman: number;
  id_lab: number;
  tanggal: string | null;
  jam_mulai: string | null;
  jam_selesai: string | null;
  kelas: string | null;
  mata_pelajaran: string | null;
  jumlah_siswa: number | null;
  keperluan: string | null;
  status: string;
  alasan_penolakan: string | null;
  users: Joined<{
    nama: string | null;
    nip: string | null;
  }>;
  laboratorium: Joined<{
    nama_lab: string | null;
    ruangan: string | null;
  }>;
};

const FILTERS: {
  value: HistoryFilter;
  label: string;
}[] = [
  { value: "Semua", label: "Semua" },
  { value: "Pending", label: "Menunggu" },
  { value: "Disetujui", label: "Disetujui" },
  { value: "Ditolak", label: "Ditolak" },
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

// ==================== HELPERS ====================

function firstJoined<T>(
  value: Joined<T>
): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value ?? null;
}

function formatDate(value: string) {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

  if (!match) return value || "-";

  const month = Number(match[2]) - 1;

  if (month < 0 || month > 11) {
    return value;
  }

  return (
    `${Number(match[3])} ` +
    `${MONTHS[month]} ` +
    match[1]
  );
}

function getInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "GR";

  if (words.length === 1) {
    return words[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return (
    words[0][0] +
    words[words.length - 1][0]
  ).toUpperCase();
}

function getStatus(
  status: BookingStatus
): {
  label: string;
  color: string;
  background: string;
  icon: IconName;
} {
  if (status === "Pending") {
    return {
      label: "Menunggu",
      color: C.amber,
      background: "#FFF3DF",
      icon: "time-outline",
    };
  }

  if (status === "Disetujui") {
    return {
      label: "Disetujui",
      color: C.green,
      background: "#E1F7EB",
      icon: "checkmark-circle-outline",
    };
  }

  if (status === "Ditolak") {
    return {
      label: "Ditolak",
      color: C.red,
      background: "#FFE8E8",
      icon: "close-circle-outline",
    };
  }

  return {
    label: String(status),
    color: C.body,
    background: "#EDF1F7",
    icon: "information-circle-outline",
  };
}

// ==================== SUMMARY CARD ====================

function SummaryCard({
  label,
  value,
  icon,
  tint,
  foreground,
}: {
  label: string;
  value: number;
  icon: IconName;
  tint: string;
  foreground: string;
}) {
  return (
    <View style={styles.summaryCard}>
      <View
        style={[
          styles.summaryIcon,
          { backgroundColor: tint },
        ]}
      >
        <Ionicons
          name={icon}
          size={22}
          color={foreground}
        />
      </View>

      <Text style={styles.summaryValue}>
        {value}
      </Text>

      <Text style={styles.summaryLabel}>
        {label}
      </Text>
    </View>
  );
}

// ==================== SECTION HEADING ====================

function SectionHeading({
  title,
  subtitle,
  teal = false,
}: {
  title: string;
  subtitle: string;
  teal?: boolean;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <View
          style={[
            styles.sectionAccent,
            teal && {
              backgroundColor: C.cyan,
            },
          ]}
        />

        <Text style={styles.sectionTitle}>
          {title}
        </Text>
      </View>

      <Text style={styles.sectionSubtitle}>
        {subtitle}
      </Text>
    </View>
  );
}

// ==================== HISTORY CARD ====================

function HistoryCard({
  booking,
  onOpen,
}: {
  booking: BookingRequest;
  onOpen: () => void;
}) {
  const status =
    getStatus(booking.status);

  return (
    <View style={styles.historyCard}>
      {/* GURU */}
      <View style={styles.cardTop}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getInitials(booking.teacherName)}
          </Text>
        </View>

        <View style={styles.teacherInfo}>
          <Text
            style={styles.teacherName}
            numberOfLines={2}
          >
            {booking.teacherName}
          </Text>

          <Text style={styles.requestId}>
            Pengajuan #{booking.id}
          </Text>
        </View>
      </View>

      {/* STATUS */}
      <View style={styles.statusArea}>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                status.background,
            },
          ]}
        >
          <Ionicons
            name={status.icon}
            size={15}
            color={status.color}
          />

          <Text
            style={[
              styles.statusText,
              { color: status.color },
            ]}
          >
            {status.label}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* LABORATORIUM */}
      <View style={styles.labHighlight}>
        <View style={styles.labIcon}>
          <Ionicons
            name="desktop-outline"
            size={21}
            color={C.blue}
          />
        </View>

        <View style={styles.labContent}>
          <Text style={styles.labLabel}>
            LABORATORIUM
          </Text>

          <Text
            style={styles.labName}
            numberOfLines={2}
          >
            {booking.labName}
          </Text>
        </View>
      </View>

      {/* DATE */}
      <View style={styles.metaRow}>
        <Ionicons
          name="calendar-outline"
          size={17}
          color={C.blue}
        />

        <Text style={styles.metaText}>
          {formatDate(booking.date)}
        </Text>
      </View>

      {/* TIME */}
      <View style={styles.metaRow}>
        <Ionicons
          name="time-outline"
          size={17}
          color={C.blue}
        />

        <Text style={styles.metaText}>
          {booking.startTime} –{" "}
          {booking.endTime}
        </Text>
      </View>

      {/* SUBJECT */}
      <View style={styles.metaRow}>
        <Ionicons
          name="school-outline"
          size={17}
          color={C.blue}
        />

        <Text style={styles.metaText}>
          {booking.className} ·{" "}
          {booking.subject}
        </Text>
      </View>

      {/* STUDENTS */}
      <View style={styles.metaRow}>
        <Ionicons
          name="people-outline"
          size={17}
          color={C.blue}
        />

        <Text style={styles.metaText}>
          {booking.studentCount} siswa
        </Text>
      </View>

      {/* REJECTION REASON */}
      {booking.status === "Ditolak" &&
        !!booking.rejectionReason && (
          <View style={styles.rejectionBox}>
            <Ionicons
              name="information-circle-outline"
              size={17}
              color={C.red}
            />

            <View style={styles.rejectionContent}>
              <Text
                style={styles.rejectionTitle}
              >
                Alasan Penolakan
              </Text>

              <Text
                style={styles.rejectionText}
                numberOfLines={2}
              >
                {booking.rejectionReason}
              </Text>
            </View>
          </View>
        )}

      {/* DETAIL BUTTON */}
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`Lihat riwayat peminjaman ${booking.id}`}
        style={({ pressed }) => [
          styles.detailButton,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons
          name="eye-outline"
          size={19}
          color={C.white}
        />

        <Text style={styles.detailButtonText}>
          Lihat Detail Riwayat
        </Text>

        <Ionicons
          name="arrow-forward"
          size={17}
          color={C.white}
        />
      </Pressable>
    </View>
  );
}

// ==================== MAIN SCREEN ====================

export default function RiwayatLabScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 768;

  const [bookings, setBookings] =
    useState<BookingRequest[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [filter, setFilter] =
    useState<HistoryFilter>("Semua");

  const [
    selectedBooking,
    setSelectedBooking,
  ] = useState<BookingRequest | null>(
    null
  );

  const fetchSequence = useRef(0);

  // ==================== LOAD SUPABASE ====================

  const fetchBookings = useCallback(
    async (silent = false) => {
      const request =
        ++fetchSequence.current;

      if (!silent) {
        setLoading(true);
      }

      setErrorMessage("");

      try {
        const {
          data: userData,
          error: userError,
        } = await supabase.auth.getUser();

        if (
          userError ||
          !userData.user
        ) {
          throw new Error(
            "Sesi login tidak ditemukan. Silakan login kembali."
          );
        }

        const { data, error } =
          await supabase
            .from("peminjaman")
            .select(
              `
              *,
              users!fk_peminjaman_guru (
                nama,
                nip
              ),
              laboratorium!fk_peminjaman_laboratorium (
                nama_lab,
                ruangan
              )
              `
            )
            .order("created_at", {
              ascending: false,
            });

        if (error) throw error;

        const rows =
          (data ?? []) as unknown as BookingRow[];

        const formatted: BookingRequest[] =
          rows.map((row) => {
            const guru =
              firstJoined(row.users);

            const lab =
              firstJoined(
                row.laboratorium
              );

            return {
              id: String(
                row.id_peminjaman
              ),

              teacherName:
                guru?.nama ||
                "Nama Guru tidak tersedia",

              labName:
                lab?.nama_lab ||
                "Laboratorium tidak tersedia",

              labId: String(row.id_lab),

              date:
                String(row.tanggal ?? ""),

              startTime:
                String(
                  row.jam_mulai ?? ""
                ).slice(0, 5),

              endTime:
                String(
                  row.jam_selesai ?? ""
                ).slice(0, 5),

              className:
                String(row.kelas ?? ""),

              subject:
                String(
                  row.mata_pelajaran ?? ""
                ),

              studentCount:
                Number(
                  row.jumlah_siswa ?? 0
                ),

              purpose:
                String(
                  row.keperluan ?? ""
                ),

              status:
                row.status as BookingStatus,

              rejectionReason:
                row.alasan_penolakan ||
                undefined,
            };
          });

        if (
          request !==
          fetchSequence.current
        ) {
          return;
        }

        setBookings(formatted);

        // Pastikan modal detail tetap
        // mengikuti data terbaru.
        setSelectedBooking((previous) => {
          if (!previous) return null;

          return (
            formatted.find(
              (item) =>
                item.id === previous.id
            ) ?? null
          );
        });

        setErrorMessage("");
      } catch (error: unknown) {
        if (
          request !==
          fetchSequence.current
        ) {
          return;
        }

        console.error(
          "Gagal mengambil riwayat:",
          error
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil riwayat peminjaman."
        );
      } finally {
        if (
          request ===
          fetchSequence.current
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  // ==================== FOCUS & REALTIME ====================

  useFocusEffect(
    useCallback(() => {
      fetchBookings();

      const channel = supabase
        .channel(
          "laboran-riwayat-realtime"
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "peminjaman",
          },
          () => fetchBookings(true)
        )
        .subscribe();

      return () => {
        fetchSequence.current += 1;

        supabase.removeChannel(channel);
      };
    }, [fetchBookings])
  );

  const refresh = () => {
    if (loading || refreshing) return;

    setRefreshing(true);
    fetchBookings(true);
  };

  // ==================== STATISTICS ====================

  const summary = useMemo(() => {
    return {
      total: bookings.length,

      pending: bookings.filter(
        (item) =>
          item.status === "Pending"
      ).length,

      approved: bookings.filter(
        (item) =>
          item.status === "Disetujui"
      ).length,

      rejected: bookings.filter(
        (item) =>
          item.status === "Ditolak"
      ).length,
    };
  }, [bookings]);

  // ==================== SEARCH + FILTER ====================

  const filteredBookings = useMemo(() => {
    const keyword =
      search.trim().toLowerCase();

    const result = bookings.filter(
      (booking) => {
        const matchStatus =
          filter === "Semua" ||
          booking.status === filter;

        const searchText = [
          booking.id,
          booking.teacherName,
          booking.labName,
          booking.className,
          booking.subject,
          booking.date,
          booking.purpose,
          booking.rejectionReason ?? "",
        ]
          .join(" ")
          .toLowerCase();

        return (
          matchStatus &&
          searchText.includes(keyword)
        );
      }
    );

    return [...result].sort((a, b) => {
      const dateCompare =
        b.date.localeCompare(a.date);

      if (dateCompare !== 0) {
        return dateCompare;
      }

      const timeCompare =
        b.startTime.localeCompare(
          a.startTime
        );

      if (timeCompare !== 0) {
        return timeCompare;
      }

      return (
        Number(b.id) -
        Number(a.id)
      );
    });
  }, [bookings, filter, search]);

  // ==================== RENDER ====================

  return (
    <LaboranScreenLayout
      title="Riwayat Peminjaman"
      description="Pantau seluruh pengajuan laboratorium"
      icon="history"
      activeRoute="Riwayat"
      toastMessage=""
    >
      {/* HERO */}
      <View style={styles.hero}>
        <View style={styles.heroCircleOne} />
        <View style={styles.heroCircleTwo} />

        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="time-outline"
              size={28}
              color={C.white}
            />
          </View>

          <Ionicons
            name="document-text-outline"
            size={25}
            color="#C4D7FF"
          />
        </View>

        <Text style={styles.heroTitle}>
          Semua riwayat,
          {"\n"}
          lebih tertata.
        </Text>

        <Text style={styles.heroDescription}>
          Telusuri pengajuan laboratorium,
          periksa status persetujuan,
          dan lihat kembali detail
          peminjaman kapan saja.
        </Text>

        <View style={styles.heroBadge}>
          <Ionicons
            name="folder-open-outline"
            size={18}
            color="#BEEBFF"
          />

          <Text style={styles.heroBadgeText}>
            {summary.total} data peminjaman
            tercatat
          </Text>
        </View>
      </View>

      {/* SUMMARY */}
      <View style={styles.section}>
        <SectionHeading
          title="Ringkasan Riwayat"
          subtitle="Rekap status pengajuan yang dapat diakses."
        />

        <View style={styles.summaryGrid}>
          <SummaryCard
            label="Total Pengajuan"
            value={summary.total}
            icon="document-text-outline"
            tint="#E8EFFF"
            foreground={C.blue}
          />

          <SummaryCard
            label="Menunggu"
            value={summary.pending}
            icon="time-outline"
            tint="#FFF3DF"
            foreground={C.amber}
          />

          <SummaryCard
            label="Disetujui"
            value={summary.approved}
            icon="checkmark-circle-outline"
            tint="#E1F7EB"
            foreground={C.green}
          />

          <SummaryCard
            label="Ditolak"
            value={summary.rejected}
            icon="close-circle-outline"
            tint="#FFE8E8"
            foreground={C.red}
          />
        </View>
      </View>

      {/* HISTORY LIST */}
      <View style={styles.section}>
        <SectionHeading
          title="Daftar Riwayat"
          subtitle="Temukan pengajuan berdasarkan guru, laboratorium, kelas, atau status."
          teal
        />

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={20}
            color={C.muted}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Cari riwayat peminjaman..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            accessibilityLabel="Cari riwayat peminjaman"
          />

          {!!search && (
            <Pressable
              onPress={() => setSearch("")}
              accessibilityRole="button"
              accessibilityLabel="Hapus pencarian"
            >
              <Ionicons
                name="close-circle"
                size={20}
                color={C.muted}
              />
            </Pressable>
          )}
        </View>

        {/* FILTER */}
        <View style={styles.filterRow}>
          {FILTERS.map((item) => {
            const selected =
              filter === item.value;

            return (
              <Pressable
                key={item.value}
                onPress={() =>
                  setFilter(item.value)
                }
                accessibilityRole="button"
                accessibilityState={{
                  selected,
                }}
                style={[
                  styles.filterChip,
                  selected &&
                    styles.filterChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected &&
                      styles.filterTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* RESULT COUNTER */}
        <View style={styles.resultRow}>
          <Text style={styles.resultText}>
            {filteredBookings.length} riwayat
            ditemukan
          </Text>

          <Pressable
            onPress={refresh}
            disabled={
              loading || refreshing
            }
            accessibilityRole="button"
            accessibilityLabel="Muat ulang riwayat"
            style={styles.refreshButton}
          >
            {refreshing ? (
              <ActivityIndicator
                color={C.blue}
                size="small"
              />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={20}
                color={C.blue}
              />
            )}
          </Pressable>
        </View>

        {/* CONTENT */}
        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator
              size="large"
              color={C.blue}
            />

            <Text style={styles.stateText}>
              Memuat riwayat peminjaman...
            </Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.stateCard}>
            <Ionicons
              name="alert-circle-outline"
              size={35}
              color={C.red}
            />

            <Text style={styles.stateTitle}>
              Gagal Memuat Riwayat
            </Text>

            <Text style={styles.stateText}>
              {errorMessage}
            </Text>

            <Pressable
              onPress={() =>
                fetchBookings()
              }
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>
                Coba Lagi
              </Text>
            </Pressable>
          </View>
        ) : filteredBookings.length === 0 ? (
          <View style={styles.stateCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="folder-open-outline"
                size={32}
                color={C.blue}
              />
            </View>

            <Text style={styles.stateTitle}>
              {bookings.length === 0
                ? "Belum Ada Riwayat"
                : "Riwayat Tidak Ditemukan"}
            </Text>

            <Text style={styles.stateText}>
              {bookings.length === 0
                ? "Data pengajuan laboratorium akan muncul di halaman ini."
                : "Coba ubah pencarian atau filter status yang dipilih."}
            </Text>
          </View>
        ) : (
          <View style={styles.historyGrid}>
            {filteredBookings.map(
              (booking) => (
                <View
                  key={booking.id}
                  style={[
                    styles.historyGridItem,
                    wide &&
                      styles.historyGridItemWide,
                  ]}
                >
                  <HistoryCard
                    booking={booking}
                    onOpen={() =>
                      setSelectedBooking(
                        booking
                      )
                    }
                  />
                </View>
              )
            )}
          </View>
        )}
      </View>

      {/* DETAIL MODAL */}
      <HistoryDetailModal
        visible={
          selectedBooking !== null
        }
        booking={selectedBooking}
        onClose={() =>
          setSelectedBooking(null)
        }
      />
    </LaboranScreenLayout>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.76,
  },

  section: {
    marginTop: 29,
  },

  sectionHeader: {
    marginBottom: 15,
  },

  sectionTitleRow: {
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
    color: C.heading,
  },

  sectionSubtitle: {
    marginTop: 8,
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
  },

  // HERO
  hero: {
    backgroundColor: C.navy,
    padding: 21,
    borderRadius: 24,
    overflow: "hidden",
  },

  heroCircleOne: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    top: -85,
    right: -70,
    backgroundColor:
      "rgba(93,160,255,0.22)",
  },

  heroCircleTwo: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
    bottom: -75,
    left: -55,
    backgroundColor:
      "rgba(55,201,208,0.16)",
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  heroIcon: {
    width: 49,
    height: 49,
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
  },

  heroDescription: {
    color: "#D4E3FF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 11,
    marginBottom: 19,
  },

  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 9,
    paddingHorizontal: 13,
    paddingVertical: 11,
    backgroundColor:
      "rgba(255,255,255,0.14)",
    borderRadius: 12,
  },

  heroBadgeText: {
    color: C.white,
    fontSize: 11,
    fontWeight: "700",
  },

  // SUMMARY
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
  },

  summaryCard: {
    width: "46%",
    flexGrow: 1,
    minHeight: 132,
    padding: 14,
    borderRadius: 18,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
  },

  summaryIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  summaryValue: {
    color: C.heading,
    fontSize: 25,
    fontWeight: "900",
  },

  summaryLabel: {
    color: C.body,
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 16,
    marginTop: 5,
  },

  // SEARCH
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 51,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 11,
    color: C.heading,
    fontSize: 13,
  },

  // FILTER
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
    marginBottom: 14,
  },

  filterChip: {
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 10,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
  },

  filterChipSelected: {
    backgroundColor: C.blue,
    borderColor: C.blue,
  },

  filterText: {
    color: C.muted,
    fontSize: 11,
    fontWeight: "700",
  },

  filterTextSelected: {
    color: C.white,
  },

  // RESULTS
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    paddingBottom: 13,
    marginBottom: 15,
  },

  resultText: {
    color: C.body,
    fontSize: 12,
    fontWeight: "700",
  },

  refreshButton: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  // HISTORY GRID
  historyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  historyGridItem: {
    width: "100%",
    minWidth: 0,
  },

  historyGridItemWide: {
    width: "48%",
    flexGrow: 1,
  },

  // HISTORY CARD
  historyCard: {
    height: "100%",
    backgroundColor: C.white,
    borderRadius: 19,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  avatar: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    color: C.blue,
    fontSize: 15,
    fontWeight: "900",
  },

  teacherInfo: {
    flex: 1,
  },

  teacherName: {
    color: C.heading,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 20,
  },

  requestId: {
    color: C.muted,
    fontSize: 10,
    marginTop: 5,
  },

  statusArea: {
    flexDirection: "row",
    marginTop: 14,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  divider: {
    height: 1,
    backgroundColor: "#EDF1F7",
    marginVertical: 15,
  },

  labHighlight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderRadius: 13,
    padding: 12,
    backgroundColor: "#F2F6FF",
    marginBottom: 15,
  },

  labIcon: {
    width: 41,
    height: 41,
    borderRadius: 12,
    backgroundColor: "#E0EAFE",
    alignItems: "center",
    justifyContent: "center",
  },

  labContent: {
    flex: 1,
  },

  labLabel: {
    color: C.blue,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
    marginBottom: 5,
  },

  labName: {
    color: C.heading,
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 19,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 13,
  },

  metaText: {
    color: C.body,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },

  rejectionBox: {
    backgroundColor: "#FFE8E8",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    marginTop: 5,
    marginBottom: 14,
  },

  rejectionContent: {
    flex: 1,
  },

  rejectionTitle: {
    color: C.red,
    fontSize: 11,
    fontWeight: "800",
  },

  rejectionText: {
    color: C.body,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 5,
  },

  detailButton: {
    minHeight: 46,
    marginTop: "auto",
    backgroundColor: C.blue,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 10,
  },

  detailButtonText: {
    color: C.white,
    fontSize: 11,
    fontWeight: "800",
  },

  // LOADING / EMPTY / ERROR
  stateCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 19,
    padding: 27,
    alignItems: "center",
  },

  stateTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 13,
  },

  stateText: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 11,
  },

  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  retryButton: {
    marginTop: 17,
    borderRadius: 12,
    backgroundColor: C.blue,
    paddingHorizontal: 20,
    paddingVertical: 13,
  },

  retryText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },
});
