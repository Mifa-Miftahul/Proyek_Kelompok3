
import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Platform,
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
import BookingDetailModal from "@/components/Organisms/BookingDetailModal";
import { useToast } from "@/components/Molecules/Toast";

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

type FilterType =
  | "Semua"
  | "Pending"
  | "Disetujui"
  | "Ditolak";

type Decision = {
  id: string;
  status: "Disetujui" | "Ditolak";
  reason?: string;
};

const FILTERS: FilterType[] = [
  "Semua",
  "Pending",
  "Disetujui",
  "Ditolak",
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

function formatDate(value: string) {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

  if (!match) return value || "-";

  const monthIndex =
    Number(match[2]) - 1;

  if (
    monthIndex < 0 ||
    monthIndex > 11
  ) {
    return value;
  }

  return (
    `${Number(match[3])} ` +
    `${MONTHS[monthIndex]} ` +
    match[1]
  );
}

function getInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!words.length) return "GR";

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

function statusConfig(status: BookingStatus) {
  if (status === "Pending") {
    return {
      label: "Menunggu",
      color: C.amber,
      background: "#FFF3DF",
      icon: "time-outline" as IconName,
    };
  }

  if (status === "Disetujui") {
    return {
      label: "Disetujui",
      color: C.green,
      background: "#E1F7EB",
      icon:
        "checkmark-circle-outline" as IconName,
    };
  }

  if (status === "Ditolak") {
    return {
      label: "Ditolak",
      color: C.red,
      background: "#FFE8E8",
      icon:
        "close-circle-outline" as IconName,
    };
  }

  return {
    label: String(status),
    color: C.body,
    background: "#EEF2F7",
    icon:
      "information-circle-outline" as IconName,
  };
}

// ==================== STATISTIC CARD ====================

function StatCard({
  value,
  label,
  icon,
  foreground,
  background,
}: {
  value: number;
  label: string;
  icon: IconName;
  foreground: string;
  background: string;
}) {
  return (
    <View style={styles.statCard}>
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

      <Text style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );
}

// ==================== BOOKING CARD ====================

function BookingCard({
  booking,
  onDetail,
  processing,
}: {
  booking: BookingRequest;
  onDetail: () => void;
  processing: boolean;
}) {
  const status =
    statusConfig(booking.status);

  return (
    <View style={styles.bookingCard}>
      <View style={styles.bookingTop}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getInitials(booking.teacherName)}
          </Text>
        </View>

        <View style={styles.bookingIdentity}>
          <Text
            style={styles.teacherName}
            numberOfLines={2}
          >
            {booking.teacherName}
          </Text>

          <Text style={styles.bookingId}>
            Pengajuan #{booking.id}
          </Text>
        </View>
      </View>

      <View style={styles.badgeRow}>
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
            size={14}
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

      <View style={styles.cardDivider} />

      <View style={styles.labHighlight}>
        <View style={styles.labIcon}>
          <Ionicons
            name="desktop-outline"
            size={20}
            color={C.blue}
          />
        </View>

        <View style={styles.labTextArea}>
          <Text style={styles.smallLabel}>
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

      <View style={styles.detailLine}>
        <Ionicons
          name="calendar-outline"
          size={17}
          color={C.blue}
        />

        <Text style={styles.detailLineText}>
          {formatDate(booking.date)}
        </Text>
      </View>

      <View style={styles.detailLine}>
        <Ionicons
          name="time-outline"
          size={17}
          color={C.blue}
        />

        <Text style={styles.detailLineText}>
          {booking.startTime} –{" "}
          {booking.endTime}
        </Text>
      </View>

      <View style={styles.detailLine}>
        <Ionicons
          name="school-outline"
          size={17}
          color={C.blue}
        />

        <Text
          style={styles.detailLineText}
          numberOfLines={2}
        >
          {booking.className} ·{" "}
          {booking.subject}
        </Text>
      </View>

      <View style={styles.detailLine}>
        <Ionicons
          name="people-outline"
          size={17}
          color={C.blue}
        />

        <Text style={styles.detailLineText}>
          {booking.studentCount} siswa
        </Text>
      </View>

      <Pressable
        onPress={onDetail}
        disabled={processing}
        accessibilityRole="button"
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
          Lihat Detail Pengajuan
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

export default function KelolaPeminjaman() {
  const toast = useToast();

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

  const [activeFilter, setActiveFilter] =
    useState<FilterType>("Semua");

  const [selectedBooking, setSelectedBooking] =
    useState<BookingRequest | null>(null);

  const [showDetail, setShowDetail] =
    useState(false);

  const [processingId, setProcessingId] =
    useState<string | null>(null);

  const processingLock = useRef(false);
  const fetchSequence = useRef(0);

  // ==================== FETCH SUPABASE ====================

  const fetchBookings = useCallback(
    async (silent = false) => {
      const sequence =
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

        const formatted: BookingRequest[] =
          (data ?? []).map((item: any) => {
            const guru = Array.isArray(
              item.users
            )
              ? item.users[0]
              : item.users;

            const lab = Array.isArray(
              item.laboratorium
            )
              ? item.laboratorium[0]
              : item.laboratorium;

            return {
              id: String(
                item.id_peminjaman
              ),
              teacherName:
                guru?.nama ||
                "Nama Guru tidak tersedia",
              labName:
                lab?.nama_lab ||
                "Laboratorium tidak tersedia",
              labId: String(
                item.id_lab
              ),
              date:
                String(item.tanggal ?? ""),
              startTime:
                String(
                  item.jam_mulai ?? ""
                ).slice(0, 5),
              endTime:
                String(
                  item.jam_selesai ?? ""
                ).slice(0, 5),
              className:
                String(item.kelas ?? ""),
              subject:
                String(
                  item.mata_pelajaran ?? ""
                ),
              studentCount:
                Number(
                  item.jumlah_siswa ?? 0
                ),
              purpose:
                String(
                  item.keperluan ?? ""
                ),
              status:
                item.status as BookingStatus,
              rejectionReason:
                item.alasan_penolakan ||
                undefined,
            };
          });

        if (
          sequence !== fetchSequence.current
        ) {
          return;
        }

        setBookings(formatted);
        setErrorMessage("");

        // Perbarui detail yang sedang terbuka
        // apabila datanya berubah di database.
        setSelectedBooking((previous) => {
          if (!previous) return null;

          return (
            formatted.find(
              (item) =>
                item.id === previous.id
            ) ?? null
          );
        });
      } catch (error: unknown) {
        if (
          sequence !== fetchSequence.current
        ) {
          return;
        }

        console.error(
          "Gagal mengambil peminjaman:",
          error
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil data peminjaman."
        );
      } finally {
        if (
          sequence === fetchSequence.current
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
      fetchBookings();

      const channel = supabase
        .channel(
          "laboran-peminjaman-realtime"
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
    if (refreshing) return;

    setRefreshing(true);
    fetchBookings(true);
  };

  // ==================== COUNTS ====================

  const totalPending = bookings.filter(
    (item) =>
      item.status === "Pending"
  ).length;

  const totalApproved = bookings.filter(
    (item) =>
      item.status === "Disetujui"
  ).length;

  const totalRejected = bookings.filter(
    (item) =>
      item.status === "Ditolak"
  ).length;

  const filteredBookings = useMemo(() => {
    const keyword =
      search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesStatus =
        activeFilter === "Semua" ||
        booking.status === activeFilter;

      const searchableText = [
        booking.id,
        booking.teacherName,
        booking.labName,
        booking.className,
        booking.subject,
        booking.date,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        searchableText.includes(keyword)
      );
    });
  }, [
    bookings,
    search,
    activeFilter,
  ]);

  // ==================== DETAIL ====================

  const handleDetail = (
    booking: BookingRequest
  ) => {
    setSelectedBooking(booking);
    setShowDetail(true);
  };

  const closeDetail = () => {
    if (processingLock.current) {
      return;
    }

    setShowDetail(false);
    setSelectedBooking(null);
  };

  // ==================== ERROR DISPLAY ====================

  const displayActionError = (
    message: string
  ) => {
    const browser = globalThis as unknown as {
      alert?: (text: string) => void;
    };

    if (
      Platform.OS === "web" &&
      typeof browser.alert === "function"
    ) {
      browser.alert(message);
    } else {
      Alert.alert("Gagal", message);
    }
  };

  // ==================== UPDATE STATUS ====================

  const executeDecision = async (
    decision: Decision
  ) => {
    if (processingLock.current) return;

    processingLock.current = true;
    setProcessingId(decision.id);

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
          "Sesi Laboran tidak ditemukan."
        );
      }

      const payload =
        decision.status === "Disetujui"
          ? {
              status: "Disetujui",
              approved_by:
                userData.user.id,
            }
          : {
              status: "Ditolak",
              alasan_penolakan:
                decision.reason?.trim(),
              approved_by:
                userData.user.id,
            };

      // Status Pending wajib agar keputusan
      // tidak menimpa status yang sudah berubah.
      const { data, error } =
        await supabase
          .from("peminjaman")
          .update(payload)
          .eq(
            "id_peminjaman",
            Number(decision.id)
          )
          .eq("status", "Pending")
          .select("id_peminjaman")
          .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "Pengajuan tidak ditemukan, sudah diproses, atau izin perubahan ditolak."
        );
      }

      setShowDetail(false);
      setSelectedBooking(null);

      await fetchBookings(true);

      toast.show(
        decision.status === "Disetujui"
          ? "Pengajuan berhasil disetujui."
          : "Pengajuan berhasil ditolak."
      );
    } catch (error: unknown) {
      console.error(
        "Gagal memproses pengajuan:",
        error
      );

      displayActionError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memproses pengajuan."
      );

      await fetchBookings(true);
    } finally {
      processingLock.current = false;
      setProcessingId(null);
    }
  };

  // ==================== CONFIRMATION ====================

  const confirmDecision = (
    decision: Decision
  ) => {
    if (processingLock.current) return;

    if (
      decision.status === "Ditolak" &&
      !decision.reason?.trim()
    ) {
      displayActionError(
        "Alasan penolakan wajib diisi."
      );
      return;
    }

    const approving =
      decision.status === "Disetujui";

    const title = approving
      ? "Setujui Peminjaman?"
      : "Tolak Peminjaman?";

    const message = approving
      ? `Yakin ingin menyetujui pengajuan #${decision.id}?`
      : `Yakin ingin menolak pengajuan #${decision.id}?`;

    // Alert.alert tidak menyediakan
    // konfirmasi interaktif pada web.
    const browser = globalThis as unknown as {
      confirm?: (text: string) => boolean;
    };

    if (Platform.OS === "web") {
      if (
        typeof browser.confirm !==
        "function"
      ) {
        displayActionError(
          "Konfirmasi browser tidak tersedia."
        );
        return;
      }

      const accepted =
        browser.confirm(
          `${title}\n\n${message}`
        );

      if (accepted) {
        void executeDecision(decision);
      }

      return;
    }

    Alert.alert(title, message, [
      {
        text: "Batal",
        style: "cancel",
      },
      {
        text: approving
          ? "Setujui"
          : "Tolak",
        style: approving
          ? "default"
          : "destructive",
        onPress: () => {
          void executeDecision(decision);
        },
      },
    ]);
  };

  const handleApprove = (id: string) => {
    confirmDecision({
      id,
      status: "Disetujui",
    });
  };

  const handleReject = (
    id: string,
    reason: string
  ) => {
    confirmDecision({
      id,
      status: "Ditolak",
      reason,
    });
  };

  // ==================== RENDER ====================

  return (
    <LaboranScreenLayout
      title="Kelola Peminjaman"
      description="Tinjau dan konfirmasi pengajuan laboratorium"
      icon="clipboard-text"
      activeRoute="Peminjaman"
      toastMessage={toast.message}
    >
      {/* HERO */}
      <View style={styles.hero}>
        <View style={styles.heroCircleOne} />
        <View style={styles.heroCircleTwo} />

        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="clipboard-outline"
              size={27}
              color={C.white}
            />
          </View>

          <Ionicons
            name="shield-checkmark-outline"
            size={25}
            color="#C4D7FF"
          />
        </View>

        <Text style={styles.heroTitle}>
          Setiap pengajuan,
          {"\n"}
          lebih terkontrol.
        </Text>

        <Text style={styles.heroDescription}>
          Periksa permohonan penggunaan
          laboratorium dan berikan keputusan
          berdasarkan informasi pengajuan.
        </Text>

        <View style={styles.heroFoot}>
          <Ionicons
            name="time-outline"
            size={17}
            color="#BEEBFF"
          />

          <Text style={styles.heroFootText}>
            {totalPending} pengajuan
            menunggu keputusan
          </Text>
        </View>
      </View>

      {/* SUMMARY */}
      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <View style={styles.sectionAccent} />

          <Text style={styles.sectionTitle}>
            Ringkasan Pengajuan
          </Text>
        </View>

        <Text style={styles.sectionDescription}>
          Pantau jumlah pengajuan
          berdasarkan statusnya.
        </Text>

        <View style={styles.statGrid}>
          <StatCard
            value={bookings.length}
            label="Total Pengajuan"
            icon="documents-outline"
            foreground={C.blue}
            background="#E8EFFF"
          />

          <StatCard
            value={totalPending}
            label="Menunggu"
            icon="time-outline"
            foreground={C.amber}
            background="#FFF3DF"
          />

          <StatCard
            value={totalApproved}
            label="Disetujui"
            icon="checkmark-circle-outline"
            foreground={C.green}
            background="#E1F7EB"
          />

          <StatCard
            value={totalRejected}
            label="Ditolak"
            icon="close-circle-outline"
            foreground={C.red}
            background="#FFE8E8"
          />
        </View>
      </View>

      {/* LIST SECTION */}
      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <View
            style={[
              styles.sectionAccent,
              { backgroundColor: C.cyan },
            ]}
          />

          <Text style={styles.sectionTitle}>
            Daftar Pengajuan
          </Text>
        </View>

        <Text style={styles.sectionDescription}>
          Cari pengajuan berdasarkan
          guru, laboratorium, kelas,
          atau mata pelajaran.
        </Text>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={20}
            color={C.muted}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Cari pengajuan..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            accessibilityLabel="Cari pengajuan peminjaman"
          />

          {!!search && (
            <Pressable
              onPress={() => setSearch("")}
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
              activeFilter === item;

            return (
              <Pressable
                key={item}
                onPress={() =>
                  setActiveFilter(item)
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
                  {item === "Pending"
                    ? "Menunggu"
                    : item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* RESULTS */}
        <View style={styles.resultRow}>
          <Text style={styles.resultText}>
            {filteredBookings.length} pengajuan
          </Text>

          <Pressable
            onPress={refresh}
            disabled={refreshing}
            accessibilityRole="button"
            accessibilityLabel="Muat ulang pengajuan"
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
              Memuat data peminjaman...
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
              Gagal Memuat Pengajuan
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
                name="document-text-outline"
                size={32}
                color={C.blue}
              />
            </View>

            <Text style={styles.stateTitle}>
              {bookings.length === 0
                ? "Belum Ada Pengajuan"
                : "Pengajuan Tidak Ditemukan"}
            </Text>

            <Text style={styles.stateText}>
              {bookings.length === 0
                ? "Pengajuan dari Guru akan muncul di halaman ini."
                : "Coba ubah kata kunci pencarian atau filter status."}
            </Text>
          </View>
        ) : (
          <View style={styles.bookingGrid}>
            {filteredBookings.map(
              (booking) => (
                <View
                  key={booking.id}
                  style={[
                    styles.bookingGridItem,
                    wide &&
                      styles.bookingGridItemWide,
                  ]}
                >
                  <BookingCard
                    booking={booking}
                    processing={
                      processingId ===
                      booking.id
                    }
                    onDetail={() =>
                      handleDetail(booking)
                    }
                  />
                </View>
              )
            )}
          </View>
        )}
      </View>

      {/* DETAIL MODAL */}
      <BookingDetailModal
        visible={showDetail}
        booking={selectedBooking}
        onClose={closeDetail}
        onApprove={handleApprove}
        onReject={handleReject}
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
    color: C.heading,
    fontSize: 18,
    fontWeight: "800",
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    marginBottom: 16,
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
    right: -70,
    top: -80,
    backgroundColor:
      "rgba(93,160,255,0.22)",
  },

  heroCircleTwo: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
    left: -55,
    bottom: -75,
    backgroundColor:
      "rgba(55,201,208,0.17)",
  },

  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 19,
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

  heroFoot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    alignSelf: "flex-start",
    backgroundColor:
      "rgba(255,255,255,0.14)",
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 12,
  },

  heroFootText: {
    color: C.white,
    fontSize: 11,
    fontWeight: "700",
  },

  // STATISTICS
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
  },

  statCard: {
    width: "46%",
    flexGrow: 1,
    padding: 14,
    minHeight: 132,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
  },

  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 11,
  },

  statValue: {
    color: C.heading,
    fontSize: 25,
    fontWeight: "900",
  },

  statLabel: {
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
    minHeight: 50,
    paddingHorizontal: 14,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 13,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 11,
    fontSize: 13,
    color: C.heading,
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
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 11,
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

  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 13,
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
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

  // BOOKINGS GRID
  bookingGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  bookingGridItem: {
    width: "100%",
    minWidth: 0,
  },

  bookingGridItemWide: {
    width: "48%",
    flexGrow: 1,
  },

  // BOOKING CARD
  bookingCard: {
    height: "100%",
    backgroundColor: C.white,
    borderRadius: 19,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },

  bookingTop: {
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
    fontSize: 15,
    color: C.blue,
    fontWeight: "900",
  },

  bookingIdentity: {
    flex: 1,
  },

  teacherName: {
    color: C.heading,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 20,
  },

  bookingId: {
    color: C.muted,
    fontSize: 10,
    marginTop: 5,
  },

  badgeRow: {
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

  cardDivider: {
    height: 1,
    backgroundColor: "#EDF1F7",
    marginVertical: 15,
  },

  labHighlight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    backgroundColor: "#F2F6FF",
    borderRadius: 13,
    padding: 12,
    marginBottom: 15,
  },

  labIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#E0EAFE",
    alignItems: "center",
    justifyContent: "center",
  },

  labTextArea: {
    flex: 1,
  },

  smallLabel: {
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
    lineHeight: 18,
  },

  detailLine: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 13,
  },

  detailLineText: {
    color: C.body,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },

  detailButton: {
    minHeight: 46,
    borderRadius: 12,
    marginTop: "auto",
    backgroundColor: C.blue,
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

  // STATES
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
    backgroundColor: C.blue,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 17,
  },

  retryText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },
});
